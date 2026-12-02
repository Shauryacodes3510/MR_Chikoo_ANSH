import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { BUSINESS_INFO, LEGAL_LINKS } from '../../lib/businessInfo';

interface LegalLayoutProps {
  title: string;
  badge: string;
  intro: string;
  icon: React.ReactNode;
  onLaunchApp?: () => void;
  children: React.ReactNode;
}

export function LegalSection({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-4 text-sky-400 font-bold text-lg">
        <span className="shrink-0">{icon}</span>
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

export default function LegalLayout({ title, badge, intro, icon, onLaunchApp, children }: LegalLayoutProps) {
  const handleGoHome = () => {
    if (onLaunchApp) onLaunchApp();
    else window.location.href = '/';
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-sky-500 selection:text-white">
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={handleGoHome}>
            <img src="/avatar.webp" alt={BUSINESS_INFO.brandName} className="w-9 h-9 rounded-full border border-sky-400/40" />
            <div>
              <span className="font-black text-lg text-white tracking-wide">{BUSINESS_INFO.brandName}</span>
              <span className="block text-[10px] text-sky-400 uppercase tracking-widest font-semibold">Legal & Support Center</span>
            </div>
          </div>
          <button
            onClick={handleGoHome}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer border border-slate-700"
          >
            <ArrowLeft size={16} />
            <span>Back to {BUSINESS_INFO.brandName}</span>
          </button>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-12">
        <div className="mb-12 text-center sm:text-left border-b border-slate-800 pb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-sky-500/10 border border-sky-500/30 text-sky-400 text-xs font-bold mb-4">
            {icon}
            <span>{badge}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight mb-3">{title}</h1>
          <p className="text-slate-400 text-sm sm:text-base leading-relaxed max-w-2xl">{intro}</p>
          <div className="mt-4 text-xs text-slate-500 font-mono">Last updated: {BUSINESS_INFO.lastUpdated}</div>
        </div>
        <div className="space-y-10 text-slate-300 text-sm leading-relaxed">{children}</div>
      </main>

      <footer className="border-t border-slate-800 bg-slate-900/40 py-8 px-6 text-center text-xs text-slate-500">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <span>© {new Date().getFullYear()} {BUSINESS_INFO.brandName}. All rights reserved.</span>
          <div className="flex items-center justify-center flex-wrap gap-x-4 gap-y-2 text-slate-400 font-medium">
            {LEGAL_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="hover:text-sky-400 transition-colors">{l.label}</a>
            ))}
            <a href="/delete-account" className="hover:text-sky-400 transition-colors">Account Deletion</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
