'use client';

import { RendezVous, StatusRendezVous } from '@/lib/types';
import BadgeStatus from './BadgeStatus';
import { IconCheckCircle, IconXCircle, IconClipboard, IconTrash } from '@/components/Icons';

interface TableauRendezVousProps {
  rendezvous: RendezVous[];
  isAdmin?: boolean;
  onAction?: (id: number, action: 'CONFIRME' | 'ANNULE' | 'TERMINE') => void;
  onDelete?: (id: number) => void;
  loading?: boolean;
}

function formatDate(dateStr: string) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
}

function AvatarInitiales({ nom }: { nom: string }) {
  const initials = nom.replace(/^Dr\.?\s*/i, '').split(' ').map(w => w[0]).filter(Boolean).slice(0, 2).join('').toUpperCase();
  return (
    <div className="w-7 h-7 rounded-lg bg-blue-100 border border-blue-200 flex items-center justify-center shrink-0">
      <span className="text-xs font-bold text-blue-700">{initials}</span>
    </div>
  );
}

export default function TableauRendezVous({
  rendezvous,
  isAdmin = false,
  onAction,
  onDelete,
  loading,
}: TableauRendezVousProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-16 gap-3 text-gray-400">
        <div className="w-5 h-5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        <span className="text-sm">Chargement...</span>
      </div>
    );
  }

  if (rendezvous.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-3 bg-white rounded-xl border border-gray-200">
        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
          <IconClipboard className="w-6 h-6 text-gray-400" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">Aucun rendez-vous</p>
          <p className="text-xs text-gray-400 mt-0.5">Aucun résultat pour cette recherche.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
      <table className="min-w-full divide-y divide-gray-100">
        <thead>
          <tr className="bg-gray-50">
            {isAdmin && (
              <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">
                Patient
              </th>
            )}
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Médecin</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Date</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide hidden sm:table-cell">Horaire</th>
            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide">Statut</th>
            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wide">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {rendezvous.map(rdv => (
            <tr key={rdv.id} className="hover:bg-gray-50/60 transition-colors group">
              {isAdmin && (
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
                      <span className="text-xs font-bold text-gray-600">
                        {(rdv.patient?.nom ?? '?').charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">{rdv.patient?.nom ?? '—'}</p>
                      <p className="text-xs text-gray-400 truncate">{rdv.patient?.email ?? ''}</p>
                    </div>
                  </div>
                </td>
              )}
              <td className="px-4 py-3.5">
                <div className="flex items-center gap-2">
                  {rdv.medecin && <AvatarInitiales nom={rdv.medecin.nom} />}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">{rdv.medecin?.nom ?? '—'}</p>
                    <p className="text-xs text-gray-400 truncate">{rdv.medecin?.specialite ?? ''}</p>
                  </div>
                </div>
              </td>
              <td className="px-4 py-3.5">
                <p className="text-sm text-gray-700">{rdv.creneau ? formatDate(rdv.creneau.date) : '—'}</p>
              </td>
              <td className="px-4 py-3.5 hidden sm:table-cell">
                <span className="text-xs font-mono bg-gray-100 text-gray-600 px-2 py-1 rounded-md">
                  {rdv.creneau ? `${rdv.creneau.heureDebut} – ${rdv.creneau.heureFin}` : '—'}
                </span>
              </td>
              <td className="px-4 py-3.5">
                <BadgeStatus status={rdv.status as StatusRendezVous} size="sm" />
              </td>
              <td className="px-4 py-3.5 text-right">
                <div className="flex items-center justify-end gap-1">
                  {isAdmin ? (
                    <>
                      {rdv.status === 'EN_ATTENTE' && (
                        <button
                          onClick={() => onAction?.(rdv.id, 'CONFIRME')}
                          title="Confirmer"
                          className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-100 transition-colors"
                        >
                          <IconCheckCircle className="w-3.5 h-3.5" />
                          <span className="hidden md:inline">Confirmer</span>
                        </button>
                      )}
                      {(rdv.status === 'EN_ATTENTE' || rdv.status === 'CONFIRME') && (
                        <>
                          <button
                            onClick={() => onAction?.(rdv.id, 'TERMINE')}
                            title="Marquer terminé"
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-100 transition-colors"
                          >
                            <IconClipboard className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Terminé</span>
                          </button>
                          <button
                            onClick={() => onAction?.(rdv.id, 'ANNULE')}
                            title="Annuler"
                            className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 transition-colors"
                          >
                            <IconXCircle className="w-3.5 h-3.5" />
                            <span className="hidden md:inline">Annuler</span>
                          </button>
                        </>
                      )}
                      <button
                        onClick={() => onDelete?.(rdv.id)}
                        title="Supprimer"
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                      >
                        <IconTrash className="w-3.5 h-3.5" />
                      </button>
                    </>
                  ) : (
                    rdv.status !== 'TERMINE' && rdv.status !== 'ANNULE' && (
                      <button
                        onClick={() => onAction?.(rdv.id, 'ANNULE')}
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-100 transition-colors"
                      >
                        <IconXCircle className="w-3.5 h-3.5" />
                        Annuler
                      </button>
                    )
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
