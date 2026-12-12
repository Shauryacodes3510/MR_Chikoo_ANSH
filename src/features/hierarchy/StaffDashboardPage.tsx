import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Building2, GraduationCap, Layers, Loader2, School as SchoolIcon } from 'lucide-react';
import HierarchyExplorer from '../admin/hierarchy/HierarchyExplorer';
import { getMyHierarchy, type MyHierarchy } from '../../lib/invitations';
import { supabase } from '../../lib/supabase';
import { staffScopes } from './staffScopes';

interface StaffDashboardPageProps {
  onBack: () => void;
}

const LEVEL_ICON = {
  all: Building2,
  org: Building2,
  school: SchoolIcon,
  class: Layers,
} as const;

type Toast = { id: number; message: string; type: 'success' | 'error' | 'info' };

/**
 * /dashboard: the same explorer the super admin uses, started at the person's own level
 * (org admin -> their org, principal -> their school, teacher -> each class they teach).
 * The database (RLS) decides what is visible; this page only picks the starting point.
 */
export default function StaffDashboardPage({ onBack }: StaffDashboardPageProps) {
  const [hierarchy, setHierarchy] = useState<MyHierarchy | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [signedOut, setSignedOut] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
      if (!data.session) {
        if (alive) setSignedOut(true);
        return;
      }
      try {
        const h = await getMyHierarchy();
        if (alive) setHierarchy(h);
      } catch (e: any) {
        if (!alive) return;
        if (e?.code === 'not_authenticated') setSignedOut(true);
        else setError(e?.message || 'Could not load your dashboard.');
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const { scopes, waitingForClass } = useMemo(() => staffScopes(hierarchy), [hierarchy]);
  const active = scopes.find((s) => s.key === selected) || scopes[0] || null;

  const notify = useCallback((message: string, type: Toast['type']) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3500);
  }, []);

  return (
    <div className="min-h-screen bg-[#FFFBF2] text-[#172033]">
      <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
          <button
            type="button"
            onClick={onBack}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
            aria-label="Back to the app"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-2">
            <GraduationCap className="h-5 w-5 text-amber-600" />
            <h1 className="text-base font-black">My dashboard</h1>
          </div>
        </div>
        {scopes.length > 1 && (
          <div className="mx-auto flex max-w-6xl gap-2 overflow-x-auto px-4 pb-3">
            {scopes.map((s) => {
              const Icon = LEVEL_ICON[s.root.level];
              const isActive = active?.key === s.key;
              return (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setSelected(s.key)}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                    isActive ? 'border-[#172033] bg-[#172033] text-white' : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>
                    <span className="block font-bold">{s.label}</span>
                    <span className={`block ${isActive ? 'text-white/70' : 'text-slate-500'}`}>{s.sublabel}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-4">
        {signedOut && (
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center">
            <h2 className="text-lg font-black">Please sign in</h2>
            <p className="mt-2 text-sm text-slate-600">Sign in with the email your invite was sent to, then open your dashboard from your profile.</p>
            <button type="button" onClick={onBack} className="mt-4 rounded-2xl bg-[#172033] px-4 py-2 text-sm font-bold text-white">
              Go to sign in
            </button>
          </div>
        )}
        {!hierarchy && !error && !signedOut && (
          <div className="flex justify-center py-20 text-slate-500">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        )}
        {error && <p className="rounded-2xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{error}</p>}

        {hierarchy && !active && (
          <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center">
            <SchoolIcon className="mx-auto h-8 w-8 text-amber-600" />
            {waitingForClass.length > 0 ? (
              <>
                <h2 className="mt-3 text-lg font-black">You're a teacher at {waitingForClass.join(', ')}</h2>
                <p className="mt-2 text-sm text-slate-600">Your principal has not given you a class yet. Your classes will show here once they do.</p>
              </>
            ) : (
              <>
                <h2 className="mt-3 text-lg font-black">No dashboard yet</h2>
                <p className="mt-2 text-sm text-slate-600">Dashboards are for organizations, principals and teachers. Open the invite link you were sent to get access.</p>
              </>
            )}
          </div>
        )}

        {active && (
          <>
            {waitingForClass.length > 0 && (
              <p className="mb-3 rounded-2xl bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
                You're also a teacher at {waitingForClass.join(', ')}, without a class yet.
              </p>
            )}
            <HierarchyExplorer key={active.key} root={active.root} viewerRole={active.viewerRole} onNotification={notify} />
          </>
        )}
      </main>

      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`rounded-2xl px-4 py-2 text-sm font-semibold shadow-lg ${
              t.type === 'error' ? 'bg-rose-600 text-white' : t.type === 'success' ? 'bg-emerald-600 text-white' : 'bg-[#172033] text-white'
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </div>
  );
}
