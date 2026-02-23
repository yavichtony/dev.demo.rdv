'use client';

import { useState, useEffect, useCallback } from 'react';
import TableauRendezVous from '@/components/TableauRendezVous';
import BadgeStatus from '@/components/BadgeStatus';
import {
  IconChartBar, IconFilter, IconRefresh,
  IconCheckCircle, IconXCircle, IconClipboard, IconClock,
} from '@/components/Icons';
import { Medecin, RendezVous, StatusRendezVous, STATUS_LABELS } from '@/lib/types';

const ALL_STATUSES: StatusRendezVous[] = ['EN_ATTENTE', 'CONFIRME', 'ANNULE', 'TERMINE'];

const KPI_CONFIG: {
  status: StatusRendezVous;
  icon: React.ReactNode;
  borderColor: string;
  bgColor: string;
}[] = [
  { status: 'EN_ATTENTE', icon: <IconClock className="w-4 h-4" />,        borderColor: 'border-l-amber-400',   bgColor: 'bg-amber-50' },
  { status: 'CONFIRME',   icon: <IconCheckCircle className="w-4 h-4" />,  borderColor: 'border-l-blue-500',    bgColor: 'bg-blue-50' },
  { status: 'ANNULE',     icon: <IconXCircle className="w-4 h-4" />,      borderColor: 'border-l-rose-400',    bgColor: 'bg-rose-50' },
  { status: 'TERMINE',    icon: <IconClipboard className="w-4 h-4" />,    borderColor: 'border-l-emerald-500', bgColor: 'bg-emerald-50' },
];

export default function AdminPage() {
  const [rendezvous, setRendezVous] = useState<RendezVous[]>([]);
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const [filterMedecin, setFilterMedecin] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterDate, setFilterDate] = useState('');

  const loadRdv = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filterMedecin) params.set('medecinId', filterMedecin);
    if (filterStatus) params.set('status', filterStatus);
    if (filterDate) params.set('date', filterDate);
    const res = await fetch(`/api/rendezvous?${params}`);
    const data: RendezVous[] = await res.json();
    setRendezVous(data);
    setLoading(false);
  }, [filterMedecin, filterStatus, filterDate]);

  useEffect(() => {
    fetch('/api/medecins').then(r => r.json()).then(setMedecins);
  }, []);
  useEffect(() => { loadRdv(); }, [loadRdv]);

  function showNotif(type: 'success' | 'error', message: string) {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 3500);
  }

  async function handleAction(id: number, action: 'CONFIRME' | 'ANNULE' | 'TERMINE') {
    try {
      const res = await fetch(`/api/rendezvous/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: action }),
      });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error ?? 'Erreur'); }
      showNotif('success', `Statut mis à jour — ${STATUS_LABELS[action]}`);
      loadRdv();
    } catch (err: unknown) {
      showNotif('error', err instanceof Error ? err.message : 'Erreur inattendue');
    }
  }

  async function handleDelete(id: number) {
    if (!confirm('Supprimer ce rendez-vous définitivement ?')) return;
    try {
      const res = await fetch(`/api/rendezvous/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error();
      showNotif('success', 'Rendez-vous supprimé.');
      loadRdv();
    } catch {
      showNotif('error', 'Impossible de supprimer ce rendez-vous.');
    }
  }

  const hasFilters = filterMedecin || filterStatus || filterDate;

  return (
    <div className="space-y-7">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconChartBar className="w-5 h-5 text-slate-400" />
            <h1 className="text-2xl font-bold text-slate-900">Tableau de bord</h1>
          </div>
          <p className="text-sm text-slate-500">Vue d&apos;ensemble des rendez-vous médicaux.</p>
        </div>
        <button
          onClick={loadRdv}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
        >
          <IconRefresh className="w-4 h-4" />
          Actualiser
        </button>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {KPI_CONFIG.map(({ status, icon, borderColor, bgColor }) => {
          const count = rendezvous.filter(r => r.status === status).length;
          return (
            <div
              key={status}
              className={`bg-white rounded-xl border border-slate-200 border-l-4 ${borderColor} p-4 flex items-center justify-between`}
            >
              <div>
                <p className="text-3xl font-extrabold text-slate-900 leading-none">{count}</p>
                <div className="mt-2">
                  <BadgeStatus status={status} size="sm" />
                </div>
              </div>
              <div className={`w-9 h-9 rounded-xl ${bgColor} flex items-center justify-center text-slate-500`}>
                {icon}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-2 mb-3">
          <IconFilter className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-semibold text-slate-700">Filtres</span>
          {hasFilters && (
            <button
              onClick={() => { setFilterMedecin(''); setFilterStatus(''); setFilterDate(''); }}
              className="ml-auto text-xs text-slate-400 hover:text-slate-600 underline"
            >
              Effacer tout
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={filterMedecin}
            onChange={e => setFilterMedecin(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white"
          >
            <option value="">Tous les médecins</option>
            {medecins.map(m => <option key={m.id} value={m.id}>{m.nom}</option>)}
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white"
          >
            <option value="">Tous les statuts</option>
            {ALL_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
          </select>
          <input
            type="date"
            value={filterDate}
            onChange={e => setFilterDate(e.target.value)}
            className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white"
          />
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
      <div>
        <p className="text-sm font-medium text-slate-600 mb-3">
          <span className="font-bold text-slate-900">{rendezvous.length}</span> rendez-vous
          {hasFilters && <span className="ml-1 text-slate-400">(filtrés)</span>}
        </p>
        <TableauRendezVous
          rendezvous={rendezvous}
          isAdmin
          onAction={handleAction}
          onDelete={handleDelete}
          loading={loading}
        />
      </div>
    </div>
  );
}
