'use client';

import { StatusRendezVous, STATUS_LABELS } from '@/lib/types';

interface BadgeStatusProps {
  status: StatusRendezVous;
  size?: 'sm' | 'md';
}

const BADGE_STYLES: Record<StatusRendezVous, string> = {
  EN_ATTENTE: 'bg-amber-50 text-amber-700 border border-amber-200',
  CONFIRME:   'bg-blue-50 text-blue-700 border border-blue-200',
  ANNULE:     'bg-rose-50 text-rose-700 border border-rose-200',
  TERMINE:    'bg-emerald-50 text-emerald-700 border border-emerald-200',
};

const DOT_STYLES: Record<StatusRendezVous, string> = {
  EN_ATTENTE: 'bg-amber-400',
  CONFIRME:   'bg-blue-500',
  ANNULE:     'bg-rose-400',
  TERMINE:    'bg-emerald-500',
};

export default function BadgeStatus({ status, size = 'md' }: BadgeStatusProps) {
  const style = BADGE_STYLES[status] ?? 'bg-gray-50 text-gray-600 border border-gray-200';
  const dot   = DOT_STYLES[status]   ?? 'bg-gray-400';
  const label = STATUS_LABELS[status] ?? status;
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5 gap-1' : 'text-xs px-2.5 py-1 gap-1.5';

  return (
    <span className={`inline-flex items-center rounded-full font-semibold ${style} ${sizeClass}`}>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dot}`} />
      {label}
    </span>
  );
}
