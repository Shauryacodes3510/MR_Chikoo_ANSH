import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import QRCode from 'qrcode';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { supabase } from '../../../lib/supabase';
import { W2LevelTag, W2Phone } from './W2Parts';
import {
  LIMITS, THEMES, findPersonalInfo, projectProblem, renderProjectHtml, safeColor, sanitizeProject, themeOf,
  type W2ProjectData,
} from '../../../features/world2/projectKit';
import { loadMyProject, saveMyProject, type MyProjectDraft } from '../../../features/world2/myProject';

/**
 * World 2 Lesson 1.8 "Ship It!" publish screen (type `w2_publish`, config key `publish`).
 * The crazy launch: 3-2-1 → rocket → "📦 GitHub… 🚀 Vercel… 🔗 Link ready!" → a REAL link
 * (POST /api/w2/publish), with Copy / Open / Share / QR and an "Add to Home Screen" how-to.
 * update: true → the kid changes the title or colour and ships v2 to the SAME link.
 * If publishing fails or the kid is not logged in, a friendly message shows and the lesson goes on.
 * Calls onSelect(true) once (after success or after an error).
 */
export interface W2PublishConfig {
  levelTag?: string;
  /** Ship v2: same link, new version. */
  update?: boolean;
}

interface PublishResult { slug: string; url: string; version: number }
type Phase = 'ready' | 'countdown' | 'launch' | 'done' | 'error';

const STEPS = [
  { emoji: '📦', text: 'Saving your code', who: 'GitHub' },
  { emoji: '🚀', text: 'Building your app', who: 'Vercel' },
  { emoji: '🔗', text: 'Link ready!', who: '' },
];

class PublishError extends Error {
  kind: 'login' | 'busy' | 'server' | 'network';
  detail?: string;
  constructor(kind: PublishError['kind'], detail?: string) {
    super(kind);
    this.kind = kind;
    this.detail = detail;
  }
}

async function publish(project: W2ProjectData, slug: string | undefined, showcase: boolean): Promise<PublishResult> {
  let token: string | undefined;
  try {
    const { data } = await supabase.auth.getSession();
    token = data?.session?.access_token;
  } catch { /* no session */ }
  if (!token) throw new PublishError('login');

  const ctrl = new AbortController();
  const t = window.setTimeout(() => ctrl.abort(), 15000);
  try {
    const res = await fetch('/api/w2/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ project, slug, showcase }),
      signal: ctrl.signal,
    });
    let body: any = null;
    try { body = await res.json(); } catch { /* not json */ }
    if (res.status === 401 || res.status === 403) throw new PublishError('login');
    if (res.status === 429) throw new PublishError('busy');
    if (!res.ok) throw new PublishError('server', typeof body?.message === 'string' ? body.message : typeof body?.error === 'string' ? body.error : undefined);
    if (!body?.slug || !body?.url) throw new PublishError('server');
    const url = /^https?:\/\//.test(body.url) ? body.url : `${window.location.origin}${body.url.startsWith('/') ? '' : '/'}${body.url}`;
    return { slug: String(body.slug), url, version: Number(body.version) || 1 };
  } catch (e) {
    if (e instanceof PublishError) throw e;
    throw new PublishError('network');
  } finally {
    window.clearTimeout(t);
  }
}

const ERROR_TEXT: Record<PublishError['kind'], { title: string; text: string }> = {
  login: { title: 'Log in to get your link 🔑', text: 'Only logged-in builders can ship to the internet. Your app is saved on this phone. You can still finish the lesson!' },
  busy: { title: 'Whoa, so many launches! 🚦', text: 'The launch pad is busy. Wait a minute and try again.' },
  server: { title: 'Our rocket hit a cloud ☁️', text: "Something went wrong on our side. Your app is safe on this phone. Try again, or keep going!" },
  network: { title: 'No internet signal 📡', text: 'Check your internet and try again. Your app is safe on this phone.' },
};

export default function W2Publish({ config, isChecked, onSelect }: { config?: W2PublishConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const isUpdate = !!config?.update;
  const [draft, setDraft] = useState<MyProjectDraft | null>(() => loadMyProject());
  const [edit, setEdit] = useState<W2ProjectData | null>(() => draft?.project ?? null); // update mode edits a copy
  const [showcase, setShowcase] = useState<boolean>(draft?.showcase ?? false);
  const [phase, setPhase] = useState<Phase>(() => (isChecked && draft?.url && !isUpdate ? 'done' : 'ready'));
  const [count, setCount] = useState(3);
  const [lit, setLit] = useState(0);
  const [result, setResult] = useState<PublishResult | null>(() => (draft?.url && draft.slug ? { slug: draft.slug, url: draft.url, version: draft.version ?? 1 } : null));
  const [err, setErr] = useState<PublishError | null>(null);
  const sent = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const finishOnce = () => {
    if (sent.current) return;
    sent.current = true;
    onSelect(true);
  };

  const project = isUpdate ? edit : draft?.project ?? null;
  const problem = project ? projectProblem(sanitizeProject(project)) : 'no-project';
  const changed = isUpdate && !!edit && !!draft && (
    edit.title.trim() !== draft.project.title.trim() || edit.theme !== draft.project.theme || (edit.customColor ?? '') !== (draft.project.customColor ?? '')
  );
  const canLaunch = !!project && !problem && (!isUpdate || changed) && (phase === 'ready' || phase === 'error');

  const previewDoc = useMemo(
    () => (project ? renderProjectHtml(project, { version: isUpdate && changed ? (draft?.version ?? 1) + 1 : draft?.version ?? 1 }) : ''),
    [project, isUpdate, changed, draft?.version],
  );

  const launch = () => {
    if (!canLaunch || !project || !draft) return;
    setErr(null);
    setPhase('countdown');
    setCount(3);
    setLit(0);
    haptic('tap');
    soundManager.play('race_countdown');
    later(() => setCount(2), 800);
    later(() => setCount(1), 1600);
    later(() => {
      setPhase('launch');
      soundManager.play('race_go');
      haptic('combo');
      const startedAt = Date.now();
      later(() => { setLit(1); soundManager.play('whoosh'); }, 900);
      const clean = sanitizeProject(project);
      publish(clean, draft.slug, isUpdate ? draft.showcase ?? false : showcase)
        .then(r => {
          const wait = Math.max(0, 2200 - (Date.now() - startedAt));
          later(() => {
            setLit(2);
            const next: MyProjectDraft = { project: clean, slug: r.slug, url: r.url, version: r.version, showcase: isUpdate ? draft.showcase : showcase };
            saveMyProject(next);
            setDraft(next);
            setEdit(clean);
            setResult(r);
            later(() => {
              setLit(3);
              setPhase('done');
              soundManager.play('cheer');
              haptic('complete');
              confetti({ particleCount: 150, spread: 100, origin: { y: 0.55 } });
              later(() => confetti({ particleCount: 80, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } }), 250);
              later(() => confetti({ particleCount: 80, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } }), 400);
              finishOnce();
            }, 700);
          }, wait);
        })
        .catch((e: unknown) => {
          const pe = e instanceof PublishError ? e : new PublishError('network');
          later(() => {
            setErr(pe);
            setPhase('error');
            soundManager.play('incorrect');
            haptic('wrong');
            finishOnce();
          }, 900);
        });
    }, 2400);
  };

  /* ---------- no project ---------- */
  if (!draft || !project) {
    return (
      <div className="mx-auto w-full max-w-[400px] text-center">
        <W2LevelTag text={config?.levelTag} />
        <img src="/w2/think.webp" alt="Chikoo" className="mx-auto h-24 w-24 object-contain" />
        <p className="mt-2 text-[16px] font-black text-slate-800 dark:text-slate-100">Hmm, I can't find your app! 🤔</p>
        <p className="mt-1 text-[13px] font-bold text-slate-500 dark:text-slate-400">Build it in the steps before this one. You can keep going for now.</p>
        <button type="button" disabled={sent.current} onClick={finishOnce}
          className="mt-3 min-h-[46px] w-full rounded-2xl bg-violet-600 text-[15px] font-black text-white shadow-[0_4px_0_#4c1d95] disabled:opacity-50">
          Keep going ➜
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      <AnimatePresence mode="wait">
        {/* ---------- READY ---------- */}
        {(phase === 'ready' || phase === 'error') && (
          <motion.div key="ready" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -20 }}>
            <div className="mb-2 flex items-center gap-2">
              <img src={isUpdate ? '/w2/thumbs.webp' : '/w2/jump.webp'} alt="Chikoo" className="h-12 w-12 shrink-0 object-contain" />
              <div className="rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-[13px] font-extrabold text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
                {isUpdate ? 'Change ONE thing, then ship v2! Same link ✨' : 'Ready for launch, captain? 🚀'}
              </div>
            </div>

            <W2Phone doc={previewDoc} width={200} height={250} scale={0.68} className="mx-auto mb-3" glow={isUpdate && changed ? '#a855f7' : undefined} />

            {isUpdate && edit && (
              <UpdateForm p={edit} onChange={setEdit} />
            )}

            {!isUpdate && (
              <button type="button" onClick={() => { setShowcase(s => !s); soundManager.play('pop'); }}
                className={`mb-2 flex min-h-[52px] w-full items-center gap-3 rounded-2xl border-2 px-3 text-left transition-colors ${
                  showcase ? 'border-amber-400 bg-amber-50 dark:bg-amber-950/40' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
                }`}>
                <span className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${showcase ? 'bg-amber-400' : 'bg-slate-300 dark:bg-slate-600'}`}>
                  <motion.span layout className="absolute top-1 h-5 w-5 rounded-full bg-white shadow" style={{ left: showcase ? 24 : 4 }} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[14px] font-black text-slate-800 dark:text-slate-100">Send to Chikoo Showcase 🌟</span>
                  <span className="block text-[11.5px] font-bold text-slate-500 dark:text-slate-400">We check it first, then other kids can see it.</span>
                </span>
              </button>
            )}

            {phase === 'error' && err && (
              <div className="mb-2 rounded-2xl bg-rose-50 p-3 text-center ring-1 ring-rose-200 dark:bg-rose-950/40 dark:ring-rose-900">
                <p className="text-[15px] font-black text-rose-600 dark:text-rose-300">{ERROR_TEXT[err.kind].title}</p>
                <p className="mt-0.5 text-[12.5px] font-bold text-rose-500 dark:text-rose-300/80">
                  {err.detail && err.kind === 'server' ? err.detail : ERROR_TEXT[err.kind].text}
                </p>
              </div>
            )}

            {problem && problem !== 'no-project' && (
              <div className="mb-2 text-center">
                <p className="text-[12.5px] font-bold text-rose-500">{problem}</p>
                {!isUpdate && (
                  <p className="text-[11.5px] font-bold text-slate-500 dark:text-slate-400">Go back and fix it in the steps before, or keep going.</p>
                )}
                <button type="button" onClick={finishOnce} className="mt-1 min-h-[34px] text-[12.5px] font-black text-violet-600 underline dark:text-violet-300">
                  Keep going ➜
                </button>
              </div>
            )}

            <motion.button
              type="button"
              onClick={launch}
              disabled={!canLaunch}
              whileTap={canLaunch ? { scale: 0.95 } : {}}
              animate={canLaunch ? { scale: [1, 1.03, 1] } : {}}
              transition={{ repeat: Infinity, duration: 1.4 }}
              className={`min-h-[58px] w-full rounded-2xl text-[19px] font-black tracking-wide ${
                canLaunch ? 'bg-gradient-to-r from-orange-500 via-pink-500 to-violet-600 text-white shadow-[0_5px_0_#6d28d9]' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
              }`}
            >
              {phase === 'error' ? '🔁 Try again' : isUpdate ? `🚀 Ship v${(draft.version ?? 1) + 1}` : '🚀 PUBLISH!'}
            </motion.button>
            {isUpdate && !changed && <p className="mt-1 text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">Change the title or the colour first.</p>}
          </motion.div>
        )}

        {/* ---------- COUNTDOWN + LAUNCH ---------- */}
        {(phase === 'countdown' || phase === 'launch') && (
          <motion.div key="launch" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#0b1026] via-indigo-950 to-violet-900 p-4 text-white shadow-xl"
            style={{ minHeight: 420 }}>
            <Stars />
            {phase === 'countdown' && (
              <div className="relative flex h-[380px] flex-col items-center justify-center">
                <p className="text-[13px] font-black uppercase tracking-[0.25em] text-violet-200">Launch in</p>
                <AnimatePresence mode="popLayout">
                  <motion.p key={count} initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.3, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                    className="text-[120px] font-black leading-none text-yellow-300 drop-shadow-[0_0_24px_rgba(250,204,21,.7)]">
                    {count}
                  </motion.p>
                </AnimatePresence>
                <span className="mt-4 text-[46px]">🚀</span>
              </div>
            )}
            {phase === 'launch' && (
              <div className="relative flex h-[380px] flex-col">
                <div className="relative h-[200px]">
                  <motion.div className="absolute left-1/2 flex -translate-x-1/2 flex-col items-center"
                    initial={{ bottom: -10 }} animate={{ bottom: [-10, 40, 120, 260] }} transition={{ duration: 3.2, times: [0, 0.25, 0.6, 1], ease: 'easeIn' }}>
                    <motion.span className="text-[64px] leading-none" style={{ display: 'inline-block', rotate: -45 }}
                      animate={{ x: [0, -2, 2, -1, 1, 0] }} transition={{ repeat: Infinity, duration: 0.25 }}>
                      🚀
                    </motion.span>
                    <motion.span className="-mt-2 text-[30px]" animate={{ scaleY: [1, 1.5, 1], opacity: [1, 0.7, 1] }} transition={{ repeat: Infinity, duration: 0.2 }}>
                      🔥
                    </motion.span>
                  </motion.div>
                  <motion.div className="absolute bottom-0 left-0 right-0 text-center text-[34px]" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.6, duration: 1 }}>
                    💨💨💨
                  </motion.div>
                </div>
                <div className="relative mt-auto space-y-2">
                  {STEPS.map((s, i) => {
                    const on = lit > i;
                    const now = lit === i;
                    return (
                      <motion.div key={i} animate={on ? { scale: [0.95, 1.05, 1] } : {}}
                        className={`flex min-h-[44px] items-center gap-3 rounded-2xl px-3 transition-colors ${
                          on ? 'bg-emerald-400/90 text-slate-900' : now ? 'bg-white/15 text-white' : 'bg-white/5 text-white/40'
                        }`}>
                        <span className="text-[22px]">{s.emoji}</span>
                        <span className="flex-1 text-[14px] font-black">
                          {s.text}{s.who && <span className="font-bold opacity-80"> ({s.who})</span>}{!on && now ? '…' : ''}
                        </span>
                        <span className="text-[16px]">{on ? '✅' : now ? <Spinner /> : ''}</span>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* ---------- DONE ---------- */}
        {phase === 'done' && result && (
          <motion.div key="done" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="mb-2 flex items-center gap-2">
              <img src="/w2/wow.webp" alt="Chikoo" className="h-14 w-14 shrink-0 object-contain" />
              <div>
                <p className="text-[19px] font-black leading-tight text-slate-800 dark:text-white">
                  {isUpdate ? 'v' + result.version + ' is LIVE! ✨' : 'Your app is LIVE! 🌍'}
                </p>
                <p className="text-[12.5px] font-bold text-slate-500 dark:text-slate-400">
                  {isUpdate ? 'Same link. Everyone sees the new version!' : 'Anyone, anywhere can open it now.'}
                </p>
              </div>
            </div>
            <LinkCard result={result} title={draft.project.title} showVersion={isUpdate || result.version > 1} />
            {!isUpdate && draft.showcase && (
              <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-center text-[12.5px] font-extrabold text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:text-amber-200 dark:ring-amber-900">
                🌟 Sent to the Showcase! Chikoo's team checks it first.
              </p>
            )}
            {!isUpdate && <HomeScreenHowTo />}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ---------------- pieces ---------------- */

function Spinner() {
  return <motion.span className="inline-block" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.8, ease: 'linear' }}>⏳</motion.span>;
}

function Stars() {
  const stars = useMemo(() => Array.from({ length: 28 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 53) % 100, d: 1 + (i % 3), delay: (i % 7) * 0.3 })), []);
  return (
    <div className="pointer-events-none absolute inset-0">
      {stars.map((s, i) => (
        <motion.span key={i} className="absolute rounded-full bg-white"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.d, height: s.d }}
          animate={{ opacity: [0.2, 1, 0.2], y: [0, 40] }} transition={{ repeat: Infinity, duration: 1.6, delay: s.delay }} />
      ))}
    </div>
  );
}

function LinkCard({ result, title, showVersion }: { result: PublishResult; title: string; showVersion: boolean }) {
  const [copied, setCopied] = useState(false);
  const [qr, setQr] = useState('');
  const [showQr, setShowQr] = useState(false);
  const pretty = result.url.replace(/^https?:\/\//, '');

  useEffect(() => {
    let alive = true;
    QRCode.toDataURL(result.url, { margin: 1, width: 240, color: { dark: '#1e1b4b', light: '#ffffff' } })
      .then(d => { if (alive) setQr(d); })
      .catch(() => {});
    return () => { alive = false; };
  }, [result.url]);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(result.url);
      setCopied(true);
      soundManager.play('pop');
      window.setTimeout(() => setCopied(false), 1800);
    } catch { /* clipboard blocked */ }
  };
  const share = async () => {
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ title, text: `Look what I built! ${title} 🚀`, url: result.url }); } catch { /* cancelled */ }
    } else {
      copy();
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-to-br from-violet-600 to-fuchsia-500 p-[3px] shadow-lg">
      <div className="rounded-[21px] bg-white p-3 dark:bg-slate-900">
        <div className="flex items-center gap-2">
          <span className="text-[22px]">🔗</span>
          <p className="min-w-0 flex-1 truncate font-mono text-[14px] font-black text-violet-700 dark:text-violet-300">{pretty}</p>
          {showVersion && <span className="shrink-0 rounded-full bg-violet-600 px-2 py-0.5 text-[11px] font-black text-white">v{result.version}</span>}
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={copy}
            className="min-h-[44px] rounded-xl bg-slate-100 text-[13px] font-black text-slate-700 dark:bg-slate-800 dark:text-slate-100">
            {copied ? '✅ Copied' : '📋 Copy'}
          </motion.button>
          <motion.a whileTap={{ scale: 0.93 }} href={result.url} target="_blank" rel="noopener noreferrer"
            className="flex min-h-[44px] items-center justify-center rounded-xl bg-slate-100 text-[13px] font-black text-slate-700 dark:bg-slate-800 dark:text-slate-100">
            🌐 Open
          </motion.a>
          <motion.button type="button" whileTap={{ scale: 0.93 }} onClick={share}
            className="min-h-[44px] rounded-xl bg-violet-600 text-[13px] font-black text-white shadow-[0_3px_0_#4c1d95]">
            📤 Share
          </motion.button>
        </div>
        <button type="button" onClick={() => setShowQr(s => !s)}
          className="mt-2 min-h-[36px] w-full rounded-xl border-2 border-dashed border-violet-300 text-[12.5px] font-black text-violet-600 dark:border-violet-700 dark:text-violet-300">
          {showQr ? 'Hide QR code' : '📱 Show QR code (scan with another phone)'}
        </button>
        <AnimatePresence>
          {showQr && qr && (
            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
              <img src={qr} alt="QR code for your app" className="mx-auto mt-2 h-[170px] w-[170px] rounded-xl ring-1 ring-slate-200" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function HomeScreenHowTo() {
  const [os, setOs] = useState<'iphone' | 'android'>(() =>
    typeof navigator !== 'undefined' && /iphone|ipad|ipod/i.test(navigator.userAgent) ? 'iphone' : 'android');
  const steps = os === 'iphone'
    ? ['Open your link in Safari 🧭', 'Tap Share ⬆️ at the bottom', 'Tap "Add to Home Screen" ➕', 'Your app gets its own icon! 🎉']
    : ['Open your link in Chrome 🌐', 'Tap the ⋮ menu (top right)', 'Tap "Add to Home screen" ➕', 'Your app gets its own icon! 🎉'];
  return (
    <div className="mt-2.5 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
      <p className="text-[13px] font-black text-slate-700 dark:text-slate-100">📲 Put it on your Home Screen</p>
      <div className="mt-1.5 grid grid-cols-2 gap-1.5">
        {(['iphone', 'android'] as const).map(o => (
          <button key={o} type="button" onClick={() => setOs(o)}
            className={`min-h-[34px] rounded-xl text-[12.5px] font-black ${os === o ? 'bg-violet-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700'}`}>
            {o === 'iphone' ? '🍎 iPhone' : '🤖 Android'}
          </button>
        ))}
      </div>
      <ol className="mt-2 space-y-1">
        {steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 text-[12.5px] font-bold text-slate-600 dark:text-slate-300">
            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-violet-600 text-[10.5px] font-black text-white">{i + 1}</span>
            {s}
          </li>
        ))}
      </ol>
    </div>
  );
}

function UpdateForm({ p, onChange }: { p: W2ProjectData; onChange: (p: W2ProjectData) => void }) {
  const [colorText, setColorText] = useState('');
  const [colorErr, setColorErr] = useState('');
  const titleBad = p.title ? findPersonalInfo(p.title) : null;

  const applyColor = () => {
    const c = safeColor(colorText);
    if (!c || (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', c))) {
      setColorErr(`The browser doesn't know “${colorText.trim() || '…'}”. Try gold or tomato!`);
      soundManager.play('incorrect');
      return;
    }
    setColorErr('');
    onChange({ ...p, customColor: c });
    soundManager.play('pop');
  };

  return (
    <div className="mb-2.5 space-y-2 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
      <label className="block">
        <span className="mb-0.5 block text-[11.5px] font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">🏷️ Title</span>
        <input value={p.title} maxLength={LIMITS.title} onChange={e => onChange({ ...p, title: e.target.value })}
          className={`min-h-[40px] w-full rounded-xl border-2 bg-white px-2.5 text-[14px] font-bold text-slate-900 outline-none focus:border-violet-500 dark:bg-slate-900 dark:text-white ${titleBad ? 'border-rose-400' : 'border-slate-200 dark:border-slate-700'}`} />
      </label>
      <div>
        <span className="mb-1 block text-[11.5px] font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">🎨 Colour</span>
        <div className="grid grid-cols-8 gap-1">
          {THEMES.map(t => {
            const on = p.theme === t.id && !p.customColor;
            return (
              <button key={t.id} type="button" title={t.label}
                onClick={() => { const { customColor: _drop, ...rest } = p; onChange({ ...rest, theme: t.id }); soundManager.play('pop'); }}
                className={`flex h-[34px] items-center justify-center rounded-lg ${on ? 'ring-2 ring-violet-500 ring-offset-1' : ''}`}
                style={{ background: t.bg }}>
                <span className="h-4 w-4 rounded-full" style={{ background: t.accent }} />
              </button>
            );
          })}
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <span className="shrink-0 font-mono text-[12px] font-bold text-sky-600 dark:text-sky-300">color:</span>
          <input value={colorText} maxLength={20} placeholder="or type a colour"
            onChange={e => { setColorText(e.target.value); setColorErr(''); }}
            onKeyDown={e => { if (e.key === 'Enter') applyColor(); }}
            className="min-h-[38px] min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-white px-2 font-mono text-[13px] font-bold text-slate-900 outline-none placeholder:font-sans placeholder:text-slate-400 focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          <button type="button" onClick={applyColor} className="min-h-[38px] shrink-0 rounded-xl bg-sky-500 px-3 text-[13px] font-black text-white shadow-[0_3px_0_#0369a1]">Use</button>
          {p.customColor && <span className="h-7 w-7 shrink-0 rounded-full shadow ring-2 ring-white" style={{ background: p.customColor || themeOf(p.theme).accent }} />}
        </div>
        {colorErr && <p className="mt-1 text-[12px] font-bold text-rose-500">{colorErr}</p>}
      </div>
    </div>
  );
}
