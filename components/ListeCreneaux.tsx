'use client';

import { Creneau } from '@/lib/types';
import { IconCalendar, IconClock } from '@/components/Icons';

interface ListeCreneauxProps {
  creneaux: Creneau[];
  onSelect?: (creneau: Creneau) => void;
  selectedId?: number;
  loading?: boolean;
}

function groupByDate(creneaux: Creneau[]) {
  return creneaux.reduce<Record<string, Creneau[]>>((acc, c) => {
    if (!acc[c.date]) acc[c.date] = [];
    acc[c.date].push(c);
    return acc;
  }, {});
}

function formatDateLabel(dateStr: string): { weekday: string; date: string } {
  const d = new Date(dateStr + 'T00:00:00');
  return {
    weekday: d.toLocaleDateString('fr-FR', { weekday: 'long' }),
    date: d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long' }),
  };
}

export default function ListeCreneaux({ creneaux, onSelect, selectedId, loading }: ListeCreneauxProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12 gap-3 text-gray-400">
        <div className="w-5 h-5 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
        <span className="text-sm">Chargement des créneaux...</span>
      </div>
    );
  }

  const disponibles = creneaux.filter(c => c.disponible);

  if (disponibles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-14 text-gray-400 gap-3">
        <div className="w-12 h-12 rounded-xl bg-gray-100 flex items-center justify-center">
          <IconCalendar className="w-6 h-6 text-gray-400" />
        </div>
        <div className="text-center">
          <p className="text-sm font-medium text-gray-500">Aucun créneau disponible</p>
          <p className="text-xs text-gray-400 mt-0.5">Ce médecin n&apos;a pas de disponibilités à venir.</p>
        </div>
      </div>
    );
  }

  const grouped = groupByDate(disponibles);
  const sortedDates = Object.keys(grouped).sort();

  return (
    <div className="space-y-5">
      {sortedDates.map(date => {
        const { weekday, date: dateLabel } = formatDateLabel(date);
        return (
          <div key={date}>
            {/* Date header */}
            <div className="flex items-center gap-2 mb-2.5">
              <div className="w-7 h-7 rounded-lg bg-blue-50 flex items-center justify-center">
                <IconCalendar className="w-3.5 h-3.5 text-blue-600" />
              </div>
              <div className="flex items-baseline gap-1.5">
                <span className="text-sm font-semibold text-gray-900 capitalize">{weekday}</span>
                <span className="text-xs text-gray-400 capitalize">{dateLabel}</span>
              </div>
              <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                {grouped[date].length} créneau{grouped[date].length > 1 ? 'x' : ''}
              </span>
            </div>

            {/* Slots */}
            <div className="flex flex-wrap gap-2">
              {grouped[date].map(creneau => (
                <button
                  key={creneau.id}
                  onClick={() => onSelect?.(creneau)}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border text-sm font-medium transition-all duration-150 ${
                    selectedId === creneau.id
                      ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-200'
                      : 'bg-white text-gray-700 border-gray-200 hover:border-blue-300 hover:text-blue-700 hover:bg-blue-50'
                  }`}
                >
                  <IconClock className="w-3.5 h-3.5" />
                  {creneau.heureDebut} – {creneau.heureFin}
                </button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
