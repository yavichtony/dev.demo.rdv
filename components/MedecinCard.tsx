'use client';

import { Medecin } from '@/lib/types';
import { IconCheck } from '@/components/Icons';

interface MedecinCardProps {
  medecin: Medecin;
  onSelect?: (medecin: Medecin) => void;
  selected?: boolean;
}

// Color palette per specialty (avatar background + text)
const SPECIALTY_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  'Médecin généraliste': { bg: 'bg-blue-100',    text: 'text-blue-700',    border: 'border-blue-200' },
  'Cardiologue':         { bg: 'bg-rose-100',     text: 'text-rose-700',    border: 'border-rose-200' },
  'Dermatologue':        { bg: 'bg-violet-100',   text: 'text-violet-700',  border: 'border-violet-200' },
  'Pédiatre':            { bg: 'bg-amber-100',    text: 'text-amber-700',   border: 'border-amber-200' },
  'Neurologue':          { bg: 'bg-indigo-100',   text: 'text-indigo-700',  border: 'border-indigo-200' },
  'Ophtalmologue':       { bg: 'bg-cyan-100',     text: 'text-cyan-700',    border: 'border-cyan-200' },
  'ORL':                 { bg: 'bg-teal-100',     text: 'text-teal-700',    border: 'border-teal-200' },
  'Gynécologue':         { bg: 'bg-pink-100',     text: 'text-pink-700',    border: 'border-pink-200' },
  'Orthopédiste':        { bg: 'bg-orange-100',   text: 'text-orange-700',  border: 'border-orange-200' },
  'Psychiatre':          { bg: 'bg-slate-100',    text: 'text-slate-700',   border: 'border-slate-200' },
};

function getInitials(nom: string): string {
  return nom
    .replace(/^Dr\.?\s*/i, '')
    .split(' ')
    .map(w => w[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export default function MedecinCard({ medecin, onSelect, selected }: MedecinCardProps) {
  const colors = SPECIALTY_COLORS[medecin.specialite] ?? {
    bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-200',
  };
  const initials = getInitials(medecin.nom);

  return (
    <button
      onClick={() => onSelect?.(medecin)}
      className={`w-full text-left p-4 rounded-xl border transition-all duration-200 group ${
        selected
          ? 'border-blue-500 bg-blue-50 shadow-md ring-2 ring-blue-500/20'
          : 'border-gray-200 bg-white hover:border-blue-300 hover:shadow-sm'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Avatar initiales */}
        <div className={`w-11 h-11 rounded-xl ${colors.bg} ${colors.border} border flex items-center justify-center shrink-0`}>
          <span className={`text-sm font-bold ${colors.text}`}>{initials}</span>
        </div>

        {/* Info */}
        <div className="min-w-0 flex-1">
          <p className={`font-semibold text-sm truncate ${selected ? 'text-blue-900' : 'text-gray-900'}`}>
            {medecin.nom}
          </p>
          <span className={`inline-block mt-0.5 text-xs font-medium px-1.5 py-0.5 rounded-md ${colors.bg} ${colors.text}`}>
            {medecin.specialite}
          </span>
        </div>

        {/* Check icon */}
        <div className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
          selected ? 'bg-blue-600 text-white' : 'bg-gray-100 text-transparent'
        }`}>
          <IconCheck className="w-3 h-3" />
        </div>
      </div>
    </button>
  );
}
