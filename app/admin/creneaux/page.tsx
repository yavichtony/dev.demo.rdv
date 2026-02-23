'use client';

import { useState, useEffect, useCallback } from 'react';
import { Creneau, Medecin } from '@/lib/types';
import {
  IconCalendar, IconClock, IconPlus, IconTrash,
  IconFilter, IconCheckCircle, IconXCircle, IconCheck,
} from '@/components/Icons';

interface CreneauForm {
  medecinId: string;
  date: string;
  heureDebut: string;
  heureFin: string;
}

const EMPTY_FORM: CreneauForm = { medecinId: '', date: '', heureDebut: '09:00', heureFin: '09:30' };

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' });
}

export default function AdminCreneauxPage() {
  const [creneaux, setCreneaux] = useState<Creneau[]>([]);
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<CreneauForm>(EMPTY_FORM);
  const [filterMedecin, setFilterMedecin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const params = filterMedecin ? `?medecinId=${filterMedecin}` : '';
    const [cRes, mRes] = await Promise.all([
      fetch(`/api/creneaux${params}`),
      fetch('/api/medecins'),
    ]);
    const cData: Creneau[] = await cRes.json();
    const mData: Medecin[] = await mRes.json();
    setCreneaux(cData);
    setMedecins(mData);
    if (mData.length > 0 && !form.medecinId) {
      setForm(f => ({ ...f, medecinId: String(mData[0].id) }));
    }
    setLoading(false);
  }, [filterMedecin, form.medecinId]);

  useEffect(() => { load(); }, [load]);

  function showNotif(type: 'success' | 'error', message: string) {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.medecinId || !form.date || !form.heureDebut || !form.heureFin) return;
    setSubmitting(true);
    try {
      const res = await fetch('/api/creneaux', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Erreur serveur');
      showNotif('success', 'Créneau créé avec succès.');
      setForm(f => ({ ...f, date: '', heureDebut: '09:00', heureFin: '09:30' }));
      load();
    } catch {
      showNotif('error', 'Erreur lors de la création du créneau.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Supprimer ce créneau ?')) return;
    try {
      const res = await fetch(`/api/creneaux/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? 'Erreur');
      showNotif('success', 'Créneau supprimé.');
      load();
    } catch (err: unknown) {
      showNotif('error', err instanceof Error ? err.message : 'Erreur inattendue');
    }
  }

  const disponibles = creneaux.filter(c => c.disponible).length;
  const reserves   = creneaux.length - disponibles;

  return (
    <div className="space-y-7">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconCalendar className="w-5 h-5 text-slate-400" />
            <h1 className="text-2xl font-bold text-slate-900">Gestion des créneaux</h1>
          </div>
          <p className="text-sm text-slate-500">Créez et gérez les disponibilités des médecins.</p>
        </div>
        {/* Mini stats */}
        {creneaux.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-100">
              <IconCheck className="w-3.5 h-3.5" />
              {disponibles} libre{disponibles !== 1 ? 's' : ''}
            </span>
            <span className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold">
              <IconClock className="w-3.5 h-3.5" />
              {reserves} réservé{reserves !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
            <IconPlus className="w-3.5 h-3.5 text-blue-600" />
          </div>
          <h2 className="text-sm font-semibold text-slate-800">Ajouter un créneau</h2>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Médecin
            </label>
            <select
              value={form.medecinId}
              onChange={e => setForm(f => ({ ...f, medecinId: e.target.value }))}
              className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
              required
            >
              <option value="">Sélectionner…</option>
              {medecins.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Date
            </label>
            <input
              type="date"
              value={form.date}
              onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
              className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Début
            </label>
            <input
              type="time"
              value={form.heureDebut}
              onChange={e => setForm(f => ({ ...f, heureDebut: e.target.value }))}
              className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Fin
            </label>
            <input
              type="time"
              value={form.heureFin}
              onChange={e => setForm(f => ({ ...f, heureFin: e.target.value }))}
              className="px-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-700 disabled:opacity-60 transition-colors"
          >
            {submitting
              ? <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              : <IconPlus className="w-3.5 h-3.5" />
            }
            {submitting ? 'Ajout…' : 'Ajouter'}
          </button>
        </form>
      </div>

      {/* Filter */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-2">
          <IconFilter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Filtrer</span>
          <select
            value={filterMedecin}
            onChange={e => setFilterMedecin(e.target.value)}
            className="ml-2 px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
          >
            <option value="">Tous les médecins</option>
            {medecins.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
          </select>
          {filterMedecin && (
            <button
              onClick={() => setFilterMedecin('')}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Effacer
            </button>
          )}
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div className={`flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium border ${
          notification.type === 'success'
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
            : 'bg-rose-50 text-rose-800 border-rose-200'
        }`}>
          {notification.type === 'success'
            ? <IconCheckCircle className="w-4 h-4 shrink-0" />
            : <IconXCircle className="w-4 h-4 shrink-0" />
          }
          {notification.message}
        </div>
      )}

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
            <div className="w-5 h-5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
            <span className="text-sm">Chargement…</span>
          </div>
        ) : creneaux.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
              <IconCalendar className="w-6 h-6 text-slate-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-500">Aucun créneau trouvé</p>
              <p className="text-xs text-slate-400 mt-0.5">Créez le premier créneau via le formulaire.</p>
            </div>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-100">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Médecin</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Date</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide hidden sm:table-cell">Horaire</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {creneaux.map(c => (
                <tr key={c.id} className="hover:bg-slate-50/60 transition-colors group">
                  <td className="px-4 py-3.5">
                    <p className="text-sm font-medium text-slate-900">
                      {c.medecin?.nom ?? `Médecin #${c.medecinId}`}
                    </p>
                    {c.medecin?.specialite && (
                      <p className="text-xs text-slate-400">{c.medecin.specialite}</p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <IconCalendar className="w-3.5 h-3.5 text-slate-400" />
                      <span className="text-sm text-slate-700 capitalize">{formatDate(c.date)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 hidden sm:table-cell">
                    <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                      {c.heureDebut} – {c.heureFin}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    {c.disponible ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0" />
                        Disponible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-400 shrink-0" />
                        Réservé
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <button
                      onClick={() => handleDelete(c.id)}
                      title="Supprimer"
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                    >
                      <IconTrash className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
