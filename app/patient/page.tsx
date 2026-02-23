'use client';

import { useState, useEffect, useCallback } from 'react';
import MedecinCard from '@/components/MedecinCard';
import ListeCreneaux from '@/components/ListeCreneaux';
import FormRendezVous from '@/components/FormRendezVous';
import { Medecin, Creneau, Patient } from '@/lib/types';
import {
  IconUser, IconCheckCircle, IconCalendar, IconArrowRight,
  IconClipboard, IconStethoscope, IconCheck,
} from '@/components/Icons';

type Step = 'select-medecin' | 'select-creneau' | 'confirm';

const STEPS: { key: Step; label: string }[] = [
  { key: 'select-medecin', label: 'Médecin' },
  { key: 'select-creneau', label: 'Créneau' },
  { key: 'confirm',        label: 'Confirmation' },
];

function StepIndicator({ step }: { step: Step }) {
  const currentIdx = STEPS.findIndex(s => s.key === step);
  return (
    <div className="flex items-center gap-0">
      {STEPS.map((s, i) => {
        const isDone   = i < currentIdx;
        const isActive = i === currentIdx;
        return (
          <div key={s.key} className="flex items-center">
            {i > 0 && (
              <div className={`w-10 h-px mx-1 ${isDone || isActive ? 'bg-blue-200' : 'bg-slate-200'}`} />
            )}
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
              isActive
                ? 'bg-blue-600 text-white'
                : isDone
                  ? 'bg-blue-50 text-blue-700'
                  : 'bg-slate-100 text-slate-400'
            }`}>
              {isDone
                ? <IconCheck className="w-3 h-3" />
                : <span className="w-3.5 text-center">{i + 1}</span>
              }
              <span className="hidden sm:inline">{s.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function PatientPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [medecins, setMedecins] = useState<Medecin[]>([]);
  const [creneaux, setCreneaux] = useState<Creneau[]>([]);

  const [selectedMedecin, setSelectedMedecin] = useState<Medecin | null>(null);
  const [selectedCreneau, setSelectedCreneau] = useState<Creneau | null>(null);
  const [step, setStep] = useState<Step>('select-medecin');

  const [loadingMedecins, setLoadingMedecins] = useState(true);
  const [loadingCreneaux, setLoadingCreneaux] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    async function load() {
      const [pRes, mRes] = await Promise.all([
        fetch('/api/patients'),
        fetch('/api/medecins'),
      ]);
      const pData: Patient[] = await pRes.json();
      const mData: Medecin[] = await mRes.json();
      setPatients(pData);
      setMedecins(mData);
      setLoadingMedecins(false);
      if (pData.length > 0) setSelectedPatient(pData[0]);
    }
    load();
  }, []);

  const loadCreneaux = useCallback(async (medecin: Medecin) => {
    setLoadingCreneaux(true);
    setCreneaux([]);
    setSelectedCreneau(null);
    const res = await fetch(`/api/medecins/${medecin.id}/creneaux`);
    const data: Creneau[] = await res.json();
    setCreneaux(data);
    setLoadingCreneaux(false);
  }, []);

  function handleSelectMedecin(medecin: Medecin) {
    setSelectedMedecin(medecin);
    setSelectedCreneau(null);
    setStep('select-creneau');
    loadCreneaux(medecin);
  }

  function handleSelectCreneau(creneau: Creneau) {
    setSelectedCreneau(creneau);
    setStep('confirm');
  }

  function handleSuccess() {
    setSuccess(true);
    setSelectedMedecin(null);
    setSelectedCreneau(null);
    setStep('select-medecin');
  }

  function handleCancel() {
    setStep('select-creneau');
    setSelectedCreneau(null);
  }

  if (success) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center mb-6">
          <IconCheckCircle className="w-10 h-10 text-emerald-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Rendez-vous enregistré</h2>
        <p className="text-slate-500 text-sm mb-8 max-w-sm">
          Votre demande a bien été reçue. Un médecin la confirmera prochainement.
        </p>
        <div className="flex gap-3">
          <button
            onClick={() => setSuccess(false)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-medium text-sm hover:bg-blue-700 transition-colors"
          >
            <IconCalendar className="w-4 h-4" />
            Prendre un autre RDV
          </button>
          <a
            href="/patient/mes-rendezvous"
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-medium text-sm hover:bg-slate-50 transition-colors"
          >
            <IconClipboard className="w-4 h-4" />
            Mes rendez-vous
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      {/* Page header + step indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <IconCalendar className="w-5 h-5 text-slate-400" />
            <h1 className="text-2xl font-bold text-slate-900">Prendre un rendez-vous</h1>
          </div>
          <p className="text-sm text-slate-500">Sélectionnez un médecin puis un créneau disponible.</p>
        </div>
        <StepIndicator step={step} />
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
        </div>
      </div>

      {/* Step content */}
      <div className="bg-white rounded-xl border border-slate-200 p-6">
        {step === 'select-medecin' && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <IconStethoscope className="w-4 h-4 text-slate-400" />
              <h2 className="text-base font-semibold text-slate-900">Choisissez un médecin</h2>
            </div>
            {loadingMedecins ? (
              <div className="flex items-center justify-center py-16 gap-3 text-slate-400">
                <div className="w-5 h-5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
                <span className="text-sm">Chargement des médecins…</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {medecins.map(m => (
                  <MedecinCard
                    key={m.id}
                    medecin={m}
                    onSelect={handleSelectMedecin}
                    selected={selectedMedecin?.id === m.id}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {step === 'select-creneau' && selectedMedecin && (
          <div>
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-2">
                <IconCalendar className="w-4 h-4 text-slate-400" />
                <div>
                  <h2 className="text-base font-semibold text-slate-900">Créneaux disponibles</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedMedecin.nom} · {selectedMedecin.specialite}
                  </p>
                </div>
              </div>
              <button
                onClick={() => { setStep('select-medecin'); setSelectedMedecin(null); }}
                className="text-xs font-medium text-slate-400 hover:text-slate-600 border border-slate-200 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Changer de médecin
              </button>
            </div>
            <ListeCreneaux
              creneaux={creneaux}
              onSelect={handleSelectCreneau}
              selectedId={selectedCreneau?.id}
              loading={loadingCreneaux}
            />
            {selectedCreneau && (
              <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
                <button
                  onClick={() => setStep('confirm')}
                  className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
                >
                  Continuer
                  <IconArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {step === 'confirm' && selectedMedecin && selectedCreneau && selectedPatient && (
          <div>
            <div className="flex items-center gap-2 mb-5">
              <IconCheckCircle className="w-4 h-4 text-slate-400" />
              <h2 className="text-base font-semibold text-slate-900">Confirmation du rendez-vous</h2>
            </div>
            <FormRendezVous
              medecin={selectedMedecin}
              creneau={selectedCreneau}
              patient={selectedPatient}
              onConfirm={handleSuccess}
              onCancel={handleCancel}
            />
          </div>
        )}
      </div>
    </div>
  );
}
