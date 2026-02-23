import Link from 'next/link';
import type { Metadata } from 'next';
import {
  IconStethoscope, IconCalendar, IconShield, IconChartBar,
  IconUser, IconCog, IconArrowRight, IconCheckCircle, IconBell, IconClipboard,
} from '@/components/Icons';

export const metadata: Metadata = {
  title: 'DEMO - Rendez-vous — Plateforme de rendez-vous médicaux',
  description: 'Plateforme de gestion de rendez-vous médicaux — démo Next.js + Prisma',
};

const features = [
  {
    icon: <IconCalendar className="w-5 h-5" />,
    title: 'Créneaux en temps réel',
    desc: 'Visualisez instantanément les disponibilités de chaque praticien, organisées par date.',
  },
  {
    icon: <IconCheckCircle className="w-5 h-5" />,
    title: 'Workflow de confirmation',
    desc: 'Circuit de validation admin complet : en attente, confirmé, terminé ou annulé.',
  },
  {
    icon: <IconBell className="w-5 h-5" />,
    title: 'Statuts dynamiques',
    desc: 'Suivi en direct de l\'état de chaque consultation, avec historique complet.',
  },
  {
    icon: <IconClipboard className="w-5 h-5" />,
    title: 'Tableau de bord admin',
    desc: 'KPI, filtres avancés et actions groupées pour une gestion efficace des plannings.',
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">

      {/* ── NAVIGATION ─────────────────────────────────────────── */}
      <header className="border-b border-gray-100 px-6 sm:px-10 h-16 flex items-center justify-between sticky top-0 bg-white/95 backdrop-blur-sm z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center">
            <IconStethoscope className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-bold text-gray-900 tracking-tight">DEMO - Rendez-vous</span>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/patient"
            className="text-sm font-medium text-gray-600 hover:text-gray-900 transition-colors hidden sm:block"
          >
            Espace patient
          </Link>
          <Link
            href="/admin"
            className="text-sm font-medium px-4 py-2 rounded-lg bg-gray-900 text-white hover:bg-gray-800 transition-colors"
          >
            Administration
          </Link>
        </div>
      </header>

      {/* ── HERO ───────────────────────────────────────────────── */}
      <section className="flex-1 flex flex-col items-center justify-center px-6 pt-16 pb-20 text-center">

        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-200 bg-blue-50 text-blue-700 text-xs font-semibold mb-8 tracking-wide uppercase">
          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
          Démo — Next.js 16 · Prisma · SQLite
        </div>

        {/* Headline */}
        <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 tracking-tight leading-tight max-w-3xl mb-6">
          La gestion de rendez-vous{' '}
          <span className="text-blue-600">médicaux</span>{' '}
          réinventée.
        </h1>
        <p className="text-lg text-gray-500 max-w-xl mb-12 leading-relaxed">
          Connectez patients et praticiens en quelques clics. Planification, confirmation
          et suivi des consultations — tout en un.
        </p>

        {/* CTA cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 w-full max-w-2xl mb-16">

          {/* Patient card */}
          <Link href="/patient" className="group">
            <div className="relative overflow-hidden rounded-2xl border border-blue-100 bg-linear-to-br from-blue-600 to-blue-700 p-7 text-left hover:shadow-xl hover:shadow-blue-200 transition-all duration-300 group-hover:-translate-y-0.5">
              {/* Decorative circle */}
              <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/10" />
              <div className="absolute -bottom-8 -right-2 w-24 h-24 rounded-full bg-white/5" />

              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center mb-4">
                  <IconUser className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-white mb-1.5">Espace Patient</h2>
                <p className="text-sm text-blue-100 mb-5 leading-relaxed">
                  Prenez rendez-vous en 3 étapes, suivez vos consultations et gérez vos annulations.
                </p>
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  Accéder
                  <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-3 text-xs text-blue-200">
                  Comptes démo : alice@demo.fr · bob@demo.fr
                </p>
              </div>
            </div>
          </Link>

          {/* Admin card */}
          <Link href="/admin" className="group">
            <div className="relative overflow-hidden rounded-2xl border border-gray-200 bg-gray-900 p-7 text-left hover:shadow-xl hover:shadow-gray-300 transition-all duration-300 group-hover:-translate-y-0.5">
              <div className="absolute -top-6 -right-6 w-32 h-32 rounded-full bg-white/5" />
              <div className="absolute -bottom-8 -right-2 w-24 h-24 rounded-full bg-white/3" />

              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center mb-4">
                  <IconCog className="w-5 h-5 text-white" />
                </div>
                <h2 className="text-xl font-bold text-white mb-1.5">Espace Admin</h2>
                <p className="text-sm text-gray-400 mb-5 leading-relaxed">
                  Tableau de bord, gestion des médecins, créneaux et validation des rendez-vous.
                </p>
                <div className="flex items-center gap-2 text-sm font-semibold text-white">
                  Accéder
                  <IconArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </div>
                <p className="mt-3 text-xs text-gray-500">
                  Accès complet sans authentification
                </p>
              </div>
            </div>
          </Link>
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-center justify-center gap-8 mb-16">
          {[
            { value: '3', label: 'Médecins', icon: <IconStethoscope className="w-4 h-4" /> },
            { value: '16+', label: 'Créneaux', icon: <IconCalendar className="w-4 h-4" /> },
            { value: '100%', label: 'Open source', icon: <IconShield className="w-4 h-4" /> },
            { value: 'REST', label: 'API complète', icon: <IconChartBar className="w-4 h-4" /> },
          ].map(s => (
            <div key={s.label} className="text-center">
              <div className="flex items-center justify-center gap-1.5 text-gray-400 mb-1">
                {s.icon}
                <span className="text-xs font-medium uppercase tracking-wide">{s.label}</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-900">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Features grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 w-full max-w-4xl">
          {features.map(f => (
            <div
              key={f.title}
              className="bg-gray-50 rounded-xl p-5 text-left border border-gray-100 hover:border-blue-200 hover:bg-blue-50/30 transition-colors"
            >
              <div className="w-9 h-9 rounded-lg bg-white border border-gray-200 flex items-center justify-center text-blue-600 mb-3 shadow-sm">
                {f.icon}
              </div>
              <p className="text-sm font-semibold text-gray-900 mb-1">{f.title}</p>
              <p className="text-xs text-gray-500 leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── FOOTER ─────────────────────────────────────────────── */}
      <footer className="border-t border-gray-100 py-5 px-8 flex items-center justify-between text-xs text-gray-400">
        <span>DEMO - Rendez-vous — Application de démonstration</span>
        <span>Next.js 16 · Prisma 6 · SQLite · Tailwind CSS v4</span>
      </footer>
    </div>
  );
}
