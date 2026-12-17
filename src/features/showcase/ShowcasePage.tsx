/**
 * /showcase: apps built by Chikoo kids in World 2 Lesson 1.8 "Ship It!" (see docs/WORLD2_PLAN.md 12.4).
 * Public gallery of APPROVED projects only (GET /api/w2/showcase). No comments, only ❤️.
 * Admins also get a "Review" tab (pending list + Approve / Reject / Remove via /api/admin/w2/projects).
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, Check, Loader2, RefreshCw, Trash2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { TEMPLATES, THEMES, type W2Template } from '../world2/projectKit';

interface ShowcaseProject {
  slug: string;
  template: W2Template;
  title: string;
  maker: { name: string; age: string };
  likes: number;
  version: number;
  created_at: string;
  theme: string | null;
  customColor: string | null;
  font: string | null;
  sticker: string | null;
}

interface ReviewProject {
  slug: string;
  template: W2Template;
  title: string;
  status: string;
  likes: number;
  version: number;
  created_at: string;
  updated_at: string;
  user_id: string | null;
  maker: { name?: string; age?: string; hobby?: string; dream?: string } | null;
}

interface ShowcasePageProps {
  /** profiles.is_admin: shows the Review tab (the server checks again). */
  isAdmin?: boolean;
  /** "Build yours": back into the app, where the lesson lives. */
  onBuild: () => void;
  onBack: () => void;
}

const templateOf = (id: string) => TEMPLATES.find(t => t.id === id);

async function authHeaders(): Promise<Record<string, string>> {
  const { data } = (await supabase?.auth.getSession()) ?? { data: { session: null } };
  const token = data?.session?.access_token;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/** Counts up to `value` once it arrives. */
function useCountUp(value: number): number {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (!value) { setShown(0); return; }
    const start = performance.now();
    const dur = 900;
    let raf = 0;
    const tick = (t: number) => {
      const k = Math.min(1, (t - start) / dur);
      setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

/** The real /p/:slug page, drawn at phone size and scaled down to fit its box. Not clickable. */
function MiniPreview({ slug, version, bg }: { slug: string; version: number; bg: string }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.45);
  useEffect(() => {
    const el = boxRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(([e]) => setScale(e.contentRect.width / 375));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={boxRef} className="relative w-full overflow-hidden" style={{ aspectRatio: '375 / 560', background: bg }}>
      <iframe
        title="App preview"
        src={`/p/${slug}?v=${version}`}
        loading="lazy"
        tabIndex={-1}
        aria-hidden="true"
        sandbox="allow-scripts allow-same-origin"
        className="pointer-events-none absolute left-0 top-0 border-0"
        style={{ width: 375, height: 560, transform: `scale(${scale})`, transformOrigin: 'top left' }}
      />
    </div>
  );
}

function TemplateBadge({ id }: { id: string }) {
  const t = templateOf(id);
  if (!t) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-orange-700 dark:bg-orange-500/20 dark:text-orange-200">
      {t.emoji} {t.label}
    </span>
  );
}

function openApp(slug: string) {
  window.location.assign(`/p/${slug}`);
}

export default function ShowcasePage({ isAdmin = false, onBuild, onBack }: ShowcasePageProps) {
  const [tab, setTab] = useState<'gallery' | 'review'>('gallery');
  const [sort, setSort] = useState<'new' | 'popular'>('new');
  const [template, setTemplate] = useState<W2Template | ''>('');
  const [projects, setProjects] = useState<ShowcaseProject[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const count = useCountUp(total);

  const load = useCallback(async () => {
    setLoading(true);
    setError(false);
    try {
      const qs = new URLSearchParams({ sort });
      if (template) qs.set('template', template);
      const res = await fetch(`/api/w2/showcase?${qs}`);
      if (!res.ok) throw new Error(String(res.status));
      const j = await res.json();
      setProjects(Array.isArray(j.projects) ? j.projects : []);
      setTotal(Number(j.total) || 0);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [sort, template]);

  useEffect(() => { if (tab === 'gallery') load(); }, [load, tab]);

  return (
    <div className="min-h-screen bg-[#FFF7EC] text-[#3b2a1a] dark:bg-[#15110e] dark:text-[#f5e9dc]">
      <div className="mx-auto flex w-full max-w-md flex-col px-4 pb-24 pt-4">
        {/* Top bar */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm active:scale-95 dark:bg-white/10"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="text-sm font-extrabold tracking-wide">Chikoo Showcase 🌟</div>
          <div className="h-10 w-10" />
        </div>

        {isAdmin && (
          <div className="mt-4 grid grid-cols-2 rounded-2xl bg-white p-1 text-sm font-bold shadow-sm dark:bg-white/10">
            {(['gallery', 'review'] as const).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => setTab(t)}
                className={`rounded-xl py-2 transition ${tab === t ? 'bg-orange-500 text-white' : 'text-orange-900/70 dark:text-orange-100/70'}`}
              >
                {t === 'gallery' ? '🖼️ Gallery' : '🛡️ Review'}
              </button>
            ))}
          </div>
        )}

        {tab === 'review' && isAdmin ? (
          <ReviewPanel />
        ) : (
          <>
            {/* Counter */}
            <div className="mt-5 rounded-3xl bg-gradient-to-br from-orange-400 to-pink-500 p-5 text-center text-white shadow-lg">
              <div className="text-5xl">🚀</div>
              <div className="mt-2 text-4xl font-black tabular-nums">{count.toLocaleString('en-IN')}</div>
              <div className="mt-1 text-base font-bold">apps built by Chikoo kids!</div>
              <button
                type="button"
                onClick={onBuild}
                className="mt-4 rounded-full bg-white px-5 py-2.5 text-sm font-extrabold text-orange-600 shadow active:scale-95"
              >
                🦦 Build yours
              </button>
            </div>

            {/* Popular / New */}
            <div className="mt-5 flex items-center justify-between">
              <div className="flex rounded-full bg-white p-1 text-xs font-bold shadow-sm dark:bg-white/10">
                {(['new', 'popular'] as const).map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSort(s)}
                    className={`rounded-full px-3 py-1.5 ${sort === s ? 'bg-orange-500 text-white' : 'opacity-70'}`}
                  >
                    {s === 'new' ? '✨ New' : '🔥 Popular'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={load}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-sm active:scale-95 dark:bg-white/10"
                aria-label="Refresh"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            {/* Template chips */}
            <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
              <Chip active={!template} onClick={() => setTemplate('')}>🌈 All</Chip>
              {TEMPLATES.map(t => (
                <Chip key={t.id} active={template === t.id} onClick={() => setTemplate(t.id)}>
                  {t.emoji} {t.label}
                </Chip>
              ))}
            </div>

            {/* Grid */}
            {loading && projects.length === 0 ? (
              <div className="mt-16 flex justify-center"><Loader2 className="h-8 w-8 animate-spin text-orange-500" /></div>
            ) : error ? (
              <EmptyState emoji="🛠️" text="Couldn't load the Showcase. Try again!" action={<SmallButton onClick={load}>Try again</SmallButton>} />
            ) : projects.length === 0 ? (
              <EmptyState
                emoji="🌱"
                text={template ? 'No apps here yet. Be the first!' : 'No apps yet. Yours could be the first!'}
                action={<SmallButton onClick={onBuild}>🦦 Build yours</SmallButton>}
              />
            ) : (
              <div className="mt-4 grid grid-cols-2 gap-3">
                {projects.map(p => {
                  const theme = THEMES.find(t => t.id === p.theme) ?? THEMES[0];
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => openApp(p.slug)}
                      className="overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-black/5 transition active:scale-[0.97] dark:bg-white/5 dark:ring-white/10"
                    >
                      <MiniPreview slug={p.slug} version={p.version} bg={theme.bg} />
                      <div className="p-2.5">
                        <div className="line-clamp-2 text-sm font-extrabold leading-tight">
                          {p.sticker ? `${p.sticker} ` : ''}{p.title || 'My app'}
                        </div>
                        <div className="mt-1.5"><TemplateBadge id={p.template} /></div>
                        <div className="mt-1.5 flex items-center justify-between text-xs opacity-80">
                          <span className="truncate">
                            by {p.maker.name || 'a Chikoo kid'}{p.maker.age ? `, ${p.maker.age}` : ''}
                          </span>
                          <span className="shrink-0 font-bold">❤️ {p.likes}</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            <p className="mt-8 text-center text-xs opacity-60">
              Every app is checked by the Chikoo team before it shows here. 🔒
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-bold shadow-sm transition ${
        active ? 'bg-orange-500 text-white' : 'bg-white text-orange-900/80 dark:bg-white/10 dark:text-orange-100/80'
      }`}
    >
      {children}
    </button>
  );
}

function SmallButton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="mt-3 rounded-full bg-orange-500 px-4 py-2 text-sm font-bold text-white active:scale-95">
      {children}
    </button>
  );
}

function EmptyState({ emoji, text, action }: { emoji: string; text: string; action?: React.ReactNode }) {
  return (
    <div className="mt-12 flex flex-col items-center text-center">
      <div className="text-6xl">{emoji}</div>
      <div className="mt-3 text-base font-bold">{text}</div>
      {action}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Admin review
// ─────────────────────────────────────────────────────────────────────────────

const REVIEW_FILTERS = ['pending', 'approved', 'rejected', 'removed', 'all'] as const;

function ReviewPanel() {
  const [status, setStatus] = useState<(typeof REVIEW_FILTERS)[number]>('pending');
  const [items, setItems] = useState<ReviewProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/w2/projects?status=${status}`, { headers: await authHeaders() });
      if (!res.ok) throw new Error(res.status === 403 ? 'Admins only.' : `Error ${res.status}`);
      const j = await res.json();
      setItems(Array.isArray(j.projects) ? j.projects : []);
    } catch (e: any) {
      setError(e?.message || 'Could not load');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { load(); }, [load]);

  const setProjectStatus = async (slug: string, next: 'approved' | 'rejected' | 'removed') => {
    if (next === 'removed' && !window.confirm('Remove this app? Its link will show "This app is resting".')) return;
    setBusy(slug);
    try {
      const res = await fetch(`/api/admin/w2/projects/${slug}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(await authHeaders()) },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setItems(list =>
        status === 'all' ? list.map(p => (p.slug === slug ? { ...p, status: next } : p)) : list.filter(p => p.slug !== slug),
      );
    } catch {
      window.alert('Could not update. Try again.');
    } finally {
      setBusy(null);
    }
  };

  const counts = items.length;

  return (
    <div className="mt-4">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {REVIEW_FILTERS.map(f => (
          <Chip key={f} active={status === f} onClick={() => setStatus(f)}>
            {f[0].toUpperCase() + f.slice(1)}
          </Chip>
        ))}
      </div>
      <div className="mt-2 flex items-center justify-between text-xs opacity-70">
        <span>{loading ? 'Loading…' : `${counts} app${counts === 1 ? '' : 's'}`}</span>
        <button type="button" onClick={load} className="flex items-center gap-1 font-bold">
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
        </button>
      </div>

      {error ? (
        <EmptyState emoji="🔒" text={error} />
      ) : !loading && items.length === 0 ? (
        <EmptyState emoji="🎉" text={status === 'pending' ? 'Nothing to review!' : 'No apps here.'} />
      ) : (
        <div className="mt-3 flex flex-col gap-4">
          {items.map(p => (
            <div key={p.slug} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:ring-white/10">
              <div className="mx-auto w-3/4">
                <MiniPreview slug={p.slug} version={p.version} bg="#f5f5f5" />
              </div>
              <div className="space-y-1.5 p-3 text-sm">
                <div className="flex items-start justify-between gap-2">
                  <div className="font-extrabold">{p.title || '(no title)'}</div>
                  <span className="shrink-0 rounded-full bg-black/5 px-2 py-0.5 text-[11px] font-bold dark:bg-white/10">
                    {p.status} · v{p.version}
                  </span>
                </div>
                <TemplateBadge id={p.template} />
                <div className="text-xs opacity-80">
                  <div>Maker: {p.maker?.name || '?'}, {p.maker?.age || '?'}</div>
                  <div>Hobby: {p.maker?.hobby || '-'}</div>
                  <div>Dream: {p.maker?.dream || '-'}</div>
                  <div>Updated: {new Date(p.updated_at).toLocaleString()} · ❤️ {p.likes}</div>
                </div>
                <a href={`/p/${p.slug}`} target="_blank" rel="noreferrer" className="inline-block text-xs font-bold text-orange-600 underline">
                  Open full page ↗
                </a>
                <div className="grid grid-cols-3 gap-2 pt-1">
                  <ReviewButton disabled={busy === p.slug || p.status === 'approved'} onClick={() => setProjectStatus(p.slug, 'approved')} className="bg-green-500">
                    <Check className="h-4 w-4" /> Approve
                  </ReviewButton>
                  <ReviewButton disabled={busy === p.slug || p.status === 'rejected'} onClick={() => setProjectStatus(p.slug, 'rejected')} className="bg-amber-500">
                    <X className="h-4 w-4" /> Reject
                  </ReviewButton>
                  <ReviewButton disabled={busy === p.slug || p.status === 'removed'} onClick={() => setProjectStatus(p.slug, 'removed')} className="bg-red-500">
                    <Trash2 className="h-4 w-4" /> Remove
                  </ReviewButton>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ReviewButton({
  disabled, onClick, className, children,
}: { disabled: boolean; onClick: () => void; className: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex items-center justify-center gap-1 rounded-xl py-2 text-xs font-bold text-white active:scale-95 disabled:opacity-40 ${className}`}
    >
      {children}
    </button>
  );
}
