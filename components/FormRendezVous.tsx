'use client';

import { useState } from 'react';
import { Creneau, Medecin, Patient } from '@/lib/types';
import { IconUser, IconStethoscope, IconCalendar, IconClock, IconClipboard, IconXCircle } from '@/components/Icons';

interface FormRendezVousProps {
  medecin: Medecin;
  creneau: Creneau;
  patient: Patient;
  onConfirm: () => void;
  onCancel: () => void;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

const rows = [
  { icon: <IconUser className="w-3.5 h-3.5" />, label: 'Patient', key: 'patient' },
  { icon: <IconStethoscope className="w-3.5 h-3.5" />, label: 'Médecin', key: 'medecin' },
  { icon: <IconStethoscope className="w-3.5 h-3.5" />, label: 'Spécialité', key: 'specialite' },
  { icon: <IconCalendar className="w-3.5 h-3.5" />, label: 'Date', key: 'date' },
  { icon: <IconClock className="w-3.5 h-3.5" />, label: 'Horaire', key: 'horaire' },
  { icon: <IconClipboard className="w-3.5 h-3.5" />, label: 'Motif', key: 'motif' },
];

export default function FormRendezVous({ medecin, creneau, patient, onConfirm, onCancel }: FormRendezVousProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const values: Record<string, string> = {
    patient: patient.nom,
    medecin: medecin.nom,
    specialite: medecin.specialite,
    date: formatDate(creneau.date),
    horaire: `${creneau.heureDebut} – ${creneau.heureFin}`,
    motif: 'Consultation',
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/rendezvous', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientId: patient.id,
          medecinId: medecin.id,
          creneauId: creneau.id,
          motif: 'Consultation',
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? 'Erreur lors de la prise de rendez-vous');
      }
      onConfirm();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erreur inconnue');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Summary card */}
      <div className="rounded-xl border border-gray-200 divide-y divide-gray-100 overflow-hidden">
        {rows.map(({ icon, label, key }) => (
          <div key={key} className="flex items-center gap-3 px-4 py-3 bg-white">
            <div className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-gray-500 shrink-0">
              {icon}
            </div>
            <span className="text-xs text-gray-500 w-20 shrink-0">{label}</span>
            <span className="text-sm font-medium text-gray-900 capitalize">{values[key]}</span>
          </div>
        ))}
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-center gap-2 text-sm text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2.5">
          <IconXCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="flex-1 px-4 py-2.5 rounded-lg border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
        >
          Retour
        </button>
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 transition-colors flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              Enregistrement...
            </>
          ) : (
            'Confirmer le rendez-vous'
          )}
        </button>
      </div>
    </form>
  );
}
