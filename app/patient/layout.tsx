import Link from 'next/link';
import type { Metadata } from 'next';
import { IconStethoscope, IconCalendar, IconClipboard, IconArrowLeft } from '@/components/Icons';

export const metadata: Metadata = {
  title: 'Espace Patient — DEMO - Rendez-vous',
};

export default function PatientLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between">

          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
              <IconStethoscope className="w-4 h-4 text-white" />
            </div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-gray-900">DEMO - Rendez-vous</span>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                Patient
              </span>
            </div>
          </div>

          <nav className="flex items-center gap-1">
            <Link
              href="/patient"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <IconCalendar className="w-4 h-4" />
              <span className="hidden sm:block">Prendre RDV</span>
            </Link>
            <Link
              href="/patient/mes-rendezvous"
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-colors"
            >
              <IconClipboard className="w-4 h-4" />
              <span className="hidden sm:block">Mes rendez-vous</span>
            </Link>
            <Link
              href="/"
              className="flex items-center gap-1.5 ml-2 px-3 py-2 rounded-lg text-sm font-medium text-gray-500 border border-gray-200 hover:bg-gray-50 transition-colors"
            >
              <IconArrowLeft className="w-4 h-4" />
              <span className="hidden sm:block">Accueil</span>
            </Link>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 py-8">
        {children}
      </main>
    </div>
  );
}
