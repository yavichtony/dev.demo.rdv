'use client';

import { useState, useEffect, useCallback } from 'react';
import TableauRendezVous from '@/components/TableauRendezVous';
import { Patient, RendezVous, STATUS_LABELS } from '@/lib/types';
import {
  IconUser, IconClipboard, IconRefresh,
  IconCheckCircle, IconXCircle,
} from '@/components/Icons';

export default function MesRendezVousPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [rendezvous, setRendezVous] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  useEffect(() => {
    fetch('/api/patients')
      .then(r => r.json())
      .then((data: Patient[]) => {
        setPatients(data);
        if (data.length > 0) setSelectedPatient(data[0]);
      });
  }, []);

  const loadRdv = useCallback(async (patient: Patient) => {
    setLoading(true);
    const res = await fetch(`/api/rendezvous?patientId=${patient.id}`);
    const data: RendezVous[] = await res.json();
    setRendezVous(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (selectedPatient) loadRdv(selectedPatient);
  }, [selectedPatient, loadRdv]);

  async function handleAnnuler(id: number) {
    try {
      const res = await fetch(`/api/rendezvous/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'ANNULE' }),
      });
      if (!res.ok) throw new Error('Erreur');
      setNotification({ type: 'success', message: `Rendez-vous annulé — ${STATUS_LABELS['ANNULE']}` });
      if (selectedPatient) loadRdv(selectedPatient);
    } catch {
      setNotification({ type: 'error', message: 'Impossible d\'annuler ce rendez-vous.' });
    }
    setTimeout(() => setNotification(null), 3500);
  }

  const pendingCount  = rendezvous.filter(r => r.status === 'EN_ATTENTE').length;
  const confirmeCount = rendezvous.filter(r => r.status === 'CONFIRME').length;

  return (
    <div className="space-y-7">
      {/* Page header */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconClipboard className="w-5 h-5 text-slate-400" />
            <h1 className="text-2xl font-bold text-slate-900">Mes rendez-vous</h1>
          </div>
          <p className="text-sm text-slate-500">Historique et gestion de vos consultations.</p>
        </div>
        <button
          onClick={() => selectedPatient && loadRdv(selectedPatient)}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-500 border border-slate-200 bg-white hover:bg-slate-50 transition-colors"
        >
          <IconRefresh className="w-4 h-4" />
          Actualiser
        </button>
      </div>

      {/* Patient selector */}
      <div className="bg-white rounded-xl border border-slate-200 p-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center shrink-0">
            <IconUser className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-medium text-slate-700">Vous êtes :</span>
            <select
              value={selectedPatient?.id ?? ''}
              onChange={e => {
                const p = patients.find(p => p.id === parseInt(e.target.value));
                setSelectedPatient(p ?? null);
              }}
              className="px-3 py-2 border border-slate-200 rounded-lg text-sm text-slate-700 bg-slate-50 focus:outline-none focus:ring-2 focus:ring-slate-300 focus:bg-white transition-colors"
            >
              {patients.map(p => (
                <option key={p.id} value={p.id}>{p.nom} — {p.email}</option>
              ))}
            </select>
          </div>
          {/* Mini summary chips */}
          {rendezvous.length > 0 && (
            <div className="ml-auto flex items-center gap-2 flex-wrap">
              {pendingCount > 0 && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 border border-amber-100">
                  {pendingCount} en attente
                </span>
              )}
              {confirmeCount > 0 && (
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100">
                  {confirmeCount} confirmé{confirmeCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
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
      <div>
        <p className="text-sm font-medium text-slate-600 mb-3">
          <span className="font-bold text-slate-900">{rendezvous.length}</span> rendez-vous
        </p>
        <TableauRendezVous
          rendezvous={rendezvous}
          isAdmin={false}
          onAction={(id) => handleAnnuler(id)}
          loading={loading}
        />
      </div>
    </div>
  );
}
