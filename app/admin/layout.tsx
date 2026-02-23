import Link from 'next/link';
import type { Metadata } from 'next';
import { IconStethoscope, IconCalendar, IconUsers, IconChartBar, IconArrowLeft } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Administration — DEMO - Rendez-vous',
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-slate-900 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <IconStethoscope className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">DEMO - Rendez-vous</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30">
                Admin
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            <Link
              href="/admin"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <IconChartBar className="w-4 h-4" />
              <span className="hidden sm:block">Tableau de bord</span>
            </Link>
            <Link
              href="/admin/medecins"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <IconUsers className="w-4 h-4" />
              <span className="hidden sm:block">Médecins</span>
            </Link>
            <Link
              href="/admin/creneaux"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            >
              <IconCalendar className="w-4 h-4" />
              <span className="hidden sm:block">Créneaux</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1.5 ml-2 px-3 py-2 rounded-lg text-sm font-medium text-slate-400 border border-white/10 hover:text-white hover:border-white/20 transition-colors"
            >
              <IconArrowLeft className="w-4 h-4" />
              <span className="hidden sm:block">Accueil</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
