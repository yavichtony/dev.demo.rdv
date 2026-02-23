'use client';

import { useState, useEffect, useCallback } from 'react';
import { Medecin } from '@/lib/types';
import {
  IconUsers, IconUser, IconPencil, IconTrash, IconPlus,
  IconCheckCircle, IconXCircle, IconStethoscope, IconX,
} from '@/components/Icons';

const SPECIALITES = [
  'Médecin généraliste',
  'Cardiologue',
  'Dermatologue',
  'Pédiatre',
  'Neurologue',
  'Ophtalmologue',
  'ORL',
  'Gynécologue',
  'Orthopédiste',
  'Psychiatre',
];

const SPECIALITE_COLORS: Record<string, string> = {
  'Médecin généraliste': 'bg-blue-100 text-blue-700',
  'Cardiologue':         'bg-rose-100 text-rose-700',
  'Dermatologue':        'bg-amber-100 text-amber-700',
  'Pédiatre':            'bg-purple-100 text-purple-700',
  'Neurologue':          'bg-indigo-100 text-indigo-700',
  'Ophtalmologue':       'bg-teal-100 text-teal-700',
  'ORL':                 'bg-orange-100 text-orange-700',
  'Gynécologue':         'bg-pink-100 text-pink-700',
  'Orthopédiste':        'bg-slate-100 text-slate-700',
  'Psychiatre':          'bg-cyan-100 text-cyan-700',
};

interface MedecinForm {
  nom: string;
  specialite: string;
}

const EMPTY_FORM: MedecinForm = { nom: '', specialite: SPECIALITES[0] };

function AvatarInitiales({ nom }: { nom: string }) {
  const initials = nom
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .map(w => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
  return (
    <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 flex items-center justify-center shrink-0">
      <span className="text-sm font-bold text-slate-600">{initials || '?'}</span>
    </div>
  );
}

export default function AdminMedecinsPage() {
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<MedecinForm>(EMPTY_FORM);
  const [editId, setEditId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/medecins');
    const data: Medecin[] = await res.json();
    setMedecins(data);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  function showNotif(type: 'success' | 'error', message: string) {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  }

  function startEdit(m: Medecin) {
    setEditId(m.id);
    setForm({ nom: m.nom, specialite: m.specialite });
  }

  function cancelEdit() {
    setEditId(null);
    setForm(EMPTY_FORM);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.nom.trim() || !form.specialite.trim()) return;
    setSubmitting(true);
    try {
      const url = editId ? `/api/medecins/${editId}` : '/api/medecins';
      const method = editId ? 'PATCH' : 'POST';
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error('Erreur serveur');
      showNotif('success', editId ? 'Médecin mis à jour.' : 'Médecin créé avec succès.');
      cancelEdit();
      load();
    } catch {
      showNotif('error', 'Erreur lors de l\'opération.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Supprimer ce médecin ? Ses créneaux seront aussi supprimés.')) return;
    try {
      const res = await fetch(`/api/medecins/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Erreur');
      showNotif('success', 'Médecin supprimé.');
      load();
    } catch {
      showNotif('error', 'Impossible de supprimer ce médecin.');
    }
  }

  return (
    <div className="space-y-7">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconUsers className="w-5 h-5 text-slate-400" />
            <h1 className="text-2xl font-bold text-slate-900">Gestion des médecins</h1>
          </div>
          <p className="text-sm text-slate-500">Ajoutez, modifiez ou supprimez des praticiens.</p>
        </div>
        <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-600 text-sm font-medium">
          <IconStethoscope className="w-4 h-4" />
          {medecins.length} médecin{medecins.length !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Form */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${editId ? 'bg-amber-50' : 'bg-blue-50'}`}>
            {editId
              ? <IconPencil className="w-3.5 h-3.5 text-amber-600" />
              : <IconPlus className="w-3.5 h-3.5 text-blue-600" />
            }
          </div>
          <h2 className="text-sm font-semibold text-slate-800">
            {editId ? 'Modifier le médecin' : 'Ajouter un médecin'}
          </h2>
        </div>
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 items-end">
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Nom complet
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <IconUser className="w-4 h-4 text-slate-400" />
              </div>
              <input
                type="text"
                placeholder="Dr. Prénom Nom"
                value={form.nom}
                onChange={e => setForm(f => ({ ...f, nom: e.target.value }))}
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
                required
              />
            </div>
          </div>
          <div className="flex-1 min-w-48">
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5">
              Spécialité
            </label>
            <div className="relative">
              <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                <IconStethoscope className="w-4 h-4 text-slate-400" />
              </div>
              <select
                value={form.specialite}
                onChange={e => setForm(f => ({ ...f, specialite: e.target.value }))}
                className="w-full pl-9 pr-3 py-2.5 border border-slate-200 rounded-lg text-sm text-slate-800 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
              >
                {SPECIALITES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-slate-900 text-white text-sm font-medium hover:bg-slate-700 disabled:opacity-60 transition-colors"
            >
              {submitting
                ? <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                : editId
                  ? <IconPencil className="w-3.5 h-3.5" />
                  : <IconPlus className="w-3.5 h-3.5" />
              }
              {submitting ? 'Enregistrement…' : editId ? 'Mettre à jour' : 'Ajouter'}
            </button>
            {editId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
              >
                <IconX className="w-3.5 h-3.5" />
                Annuler
              </button>
            )}
          </div>
        </form>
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
        ) : medecins.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 gap-3">
            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center">
              <IconUsers className="w-6 h-6 text-slate-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-slate-500">Aucun médecin enregistré</p>
              <p className="text-xs text-slate-400 mt-0.5">Ajoutez le premier praticien via le formulaire.</p>
            </div>
          </div>
        ) : (
          <table className="min-w-full divide-y divide-slate-100">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Praticien</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">Spécialité</th>
                <th className="px-4 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {medecins.map(m => (
                <tr key={m.id} className="hover:bg-slate-50/60 transition-colors group">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-3">
                      <AvatarInitiales nom={m.nom} />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{m.nom}</p>
                        <p className="text-xs text-slate-400">ID #{m.id}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${
                      SPECIALITE_COLORS[m.specialite] ?? 'bg-slate-100 text-slate-700'
                    }`}>
                      <IconStethoscope className="w-3 h-3" />
                      {m.specialite}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        onClick={() => startEdit(m)}
                        title="Modifier"
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-100 border border-amber-100 transition-colors"
                      >
                        <IconPencil className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">Modifier</span>
                      </button>
                      <button
                        onClick={() => handleDelete(m.id)}
                        title="Supprimer"
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 transition-colors"
                      >
                        <IconTrash className="w-3.5 h-3.5" />
                        <span className="hidden md:inline">Supprimer</span>
                      </button>
                    </div>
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
