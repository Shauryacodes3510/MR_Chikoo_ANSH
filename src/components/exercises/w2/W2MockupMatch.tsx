import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Hammer, PencilRuler, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2_COLORS, colorOf } from '../../../features/world2/pageKit';
import type { MockSpec, W2MockupMatchConfig } from '../../../features/world2/w2Types';
import { W2LevelTag, W2Phone } from './W2Parts';
import { fixRoundFromMine, loadMyMockup } from '../../../features/world2/myMockup';

/**
 * World 2 "Mockup to real page" screen (screen type `w2_mockup_match`).
 *
 *   build: tap "Build from design" -> the page is built section by section -> matches. Always passes.
 *   fix:   the page starts as `start`; tap clear fix-up prompts until it matches `target`.
 *          Vague prompts make the AI change the wrong thing (a miss).
 */

const KEYS: (keyof MockSpec)[] = ['title', 'emoji', 'accent', 'headerSize', 'layout', 'buttonText', 'buttonShape', 'dark'];
const CARD_NAMES = ['Top pick', 'New today', 'Best seller', 'Fan fave'];
const CARD_EMOJI = ['⭐', '🔥', '💎', '❤️'];

const PHONE_W = 150;
const PHONE_H = 236;
const SCALE = 0.42;

function esc(s: string): string {
  return s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
}

/**
 * A MockSpec as a full HTML page.
 * `sketch` draws it like a design mockup (grey wireframe, same layout and colours).
 * `upto` shows only the first sections (1 header, 2 + cards, 3 + button), for the build animation.
 */
export function renderMockDoc(spec: MockSpec, opts: { sketch?: boolean; upto?: number } = {}): string {
  const { sketch = false, upto = 3 } = opts;
  const hex = colorOf(spec.accent).hex;
  const dark = spec.dark;
  const bg = sketch ? (dark ? '#2b2f36' : '#f4f4f2') : dark ? '#0f172a' : '#ffffff';
  const fg = dark ? '#e2e8f0' : '#1e293b';
  const cardBg = sketch ? 'transparent' : dark ? '#1e293b' : '#f8fafc';
  const line = sketch ? (dark ? '#8b919a' : '#9ca3af') : 'transparent';
  const big = spec.headerSize === 'big';
  const grid = spec.layout === 'grid';
  const cards = (grid ? CARD_NAMES : CARD_NAMES.slice(0, 3)).map((name, i) => {
    const inner = sketch
      ? `<div class="ic">${CARD_EMOJI[i]}</div><div class="tx"><div class="bar" style="width:80%"></div><div class="bar thin" style="width:55%"></div></div>`
      : `<div class="ic">${CARD_EMOJI[i]}</div><div class="tx"><b>${name}</b><small>Tap to see more</small></div>`;
    return `<div class="card">${inner}</div>`;
  }).join('');

  const css = `
*{box-sizing:border-box}
body{margin:0;background:${bg};color:${fg};font-family:${sketch ? "'Comic Sans MS','Chalkboard SE',cursive" : "system-ui,-apple-system,'Segoe UI',sans-serif"};min-height:100vh}
header{background:${sketch ? hex + '55' : hex};color:${sketch ? fg : '#fff'};text-align:center;padding:${big ? '30px 14px 26px' : '12px 14px'};${sketch ? `border-bottom:2px dashed ${hex};` : ''}display:flex;${big ? 'flex-direction:column;' : ''}align-items:center;justify-content:center;gap:${big ? '6px' : '8px'}}
header .em{font-size:${big ? '52px' : '24px'};line-height:1}
header h1{margin:0;font-size:${big ? '28px' : '20px'};font-weight:800}
main{padding:16px 14px;display:${grid ? 'grid;grid-template-columns:1fr 1fr' : 'flex;flex-direction:column'};gap:12px}
.card{background:${cardBg};border:2px ${sketch ? 'dashed' : 'solid'} ${sketch ? line : dark ? '#334155' : '#e2e8f0'};border-radius:14px;padding:12px;display:flex;${grid ? 'flex-direction:column;text-align:center;' : ''}align-items:center;gap:10px}
.ic{width:${grid ? 52 : 44}px;height:${grid ? 52 : 44}px;border-radius:12px;background:${hex}${sketch ? '44' : '26'};display:flex;align-items:center;justify-content:center;font-size:${grid ? 26 : 22}px;flex-shrink:0;${sketch ? 'filter:grayscale(1);opacity:.75;' : ''}}
.tx{flex:1;min-width:0;width:100%;display:flex;flex-direction:column;gap:6px;${grid ? 'align-items:center;' : ''}}
.tx b{font-size:17px}
.tx small{font-size:13px;opacity:.6}
.bar{height:12px;border-radius:6px;background:${line}}
.bar.thin{height:9px;opacity:.6}
.btn{display:block;margin:6px 14px 20px;padding:16px;text-align:center;font-weight:800;font-size:18px;background:${sketch ? 'transparent' : hex};color:${sketch ? hex : '#fff'};border:${sketch ? `3px dashed ${hex}` : 'none'};border-radius:${spec.buttonShape === 'round' ? '999px' : '6px'};${sketch ? '' : 'box-shadow:0 4px 0 rgba(0,0,0,.2);'}}
.in{animation:in .45s ease-out}
@keyframes in{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`;

  const header = `<header class="${upto === 1 ? 'in' : ''}"><span class="em">${esc(spec.emoji)}</span><h1>${esc(spec.title)}</h1></header>`;
  const main = upto >= 2 ? `<main class="${upto === 2 ? 'in' : ''}">${cards}</main>` : '';
  const btn = upto >= 3 ? `<div class="btn ${opts.upto === 3 ? 'in' : ''}">${esc(spec.buttonText)}</div>` : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style></head><body>${upto >= 1 ? header : ''}${main}${btn}</body></html>`;
}

function diffKeys(a: MockSpec, b: MockSpec): (keyof MockSpec)[] {
  return KEYS.filter(k => a[k] !== b[k]);
}

type CardState = 'idle' | 'right' | 'miss' | 'auto';
type Fix = NonNullable<W2MockupMatchConfig['fixes']>[number];

export default function W2MockupMatch({ config: rawConfig, isChecked, onSelect }: {
  config?: W2MockupMatchConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  // useMine: fix the kid's own Lesson 4 mockup instead of the built-in one.
  const [config] = useState<W2MockupMatchConfig | undefined>(() => {
    if (!rawConfig?.useMine) return rawConfig;
    const mine = loadMyMockup();
    return mine ? { ...rawConfig, mode: 'fix', ...fixRoundFromMine(mine) } : rawConfig;
  });
  const target = config?.target;
  const mode = config?.mode === 'fix' && config.start ? 'fix' : 'build';
  const maxMisses = Math.max(0, config?.maxMisses ?? 1);

  const fixes = useMemo<Fix[]>(() => {
    const arr = [...(config?.fixes || [])];
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
    // Shuffle once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [cur, setCur] = useState<MockSpec | null>(mode === 'fix' ? config!.start! : null);
  const [shown, setShown] = useState<MockSpec | null>(mode === 'fix' ? config!.start! : null); // what the phone draws (may be a brief wrong change)
  const [upto, setUpto] = useState(3);
  const [building, setBuilding] = useState(false);
  const [cards, setCards] = useState<CardState[]>(() => fixes.map(() => 'idle'));
  const [misses, setMisses] = useState(0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; good: boolean } | null>(null);
  const [result, setResult] = useState<'pass' | 'fail' | null>(null);
  const [ver, setVer] = useState(0);
  const timers = useRef<number[]>([]);
  const done = useRef(false);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const designDoc = useMemo(() => (target ? renderMockDoc(target, { sketch: true }) : ''), [target]);
  const pageDoc = useMemo(() => (shown ? renderMockDoc(shown, { upto }) : ''), [shown, upto]);
  const left = target && cur ? diffKeys(cur, target).length : 0;
  const locked = isChecked || !!result || busy;

  const finish = (ok: boolean) => {
    if (done.current) return;
    done.current = true;
    setResult(ok ? 'pass' : 'fail');
    if (ok) {
      soundManager.play('cheer');
      haptic('complete');
      confetti({ particleCount: 110, spread: 85, origin: { y: 0.55 } });
    } else {
      soundManager.play('incorrect');
      haptic('wrong');
    }
    onSelect(ok);
  };

  /* ---------- build mode ---------- */
  const build = () => {
    if (!target || building || isChecked || result) return;
    soundManager.play('whoosh');
    haptic('tap');
    setBuilding(true);
    setUpto(0);
    setShown(target);
    setCur(target);
    [1, 2, 3].forEach((n, i) => later(() => { setUpto(n); setVer(v => v + 1); soundManager.play('pop'); }, 350 + i * 750));
    later(() => { setNote({ text: 'It matches your mockup! 🎯', good: true }); finish(true); }, 350 + 3 * 750);
  };

  /* ---------- fix mode ---------- */
  const show = (s: MockSpec) => { setShown(s); setVer(v => v + 1); };

  const miss = (i: number, text: string, wrongSpec: MockSpec) => {
    const n = misses + 1;
    setMisses(n);
    setCards(cs => cs.map((c, j) => (j === i ? 'miss' : c)));
    setBusy(true);
    soundManager.play('incorrect');
    haptic('wrong');
    show(wrongSpec);
    setNote({ text, good: false });
    later(() => {
      show(cur!);
      setBusy(false);
      if (n > maxMisses) {
        // Out of misses: the right fixes are applied for you.
        setCards(cs => cs.map((c, j) => (c === 'idle' && isRightFix(fixes[j], cur!) ? 'auto' : c)));
        setCur(target!);
        show(target!);
        setNote({ text: 'Here is how the clear prompts fix it.', good: false });
        finish(false);
      }
    }, 1700);
  };

  const isRightFix = (f: Fix, from: MockSpec) => {
    if (!f.change || !target) return false;
    const ks = Object.keys(f.change) as (keyof MockSpec)[];
    return ks.length > 0 && ks.every(k => f.change![k] === target[k]) && ks.some(k => from[k] !== target[k]);
  };

  const tapFix = (i: number) => {
    if (locked || !cur || !target || cards[i] !== 'idle') return;
    soundManager.play('click');
    haptic('tap');
    const f = fixes[i];
    if (!f.change) {
      // Vague prompt: the AI guesses, and changes the wrong thing.
      const other = W2_COLORS.find(c => c.id !== cur.accent && c.id !== target.accent)?.id || cur.accent;
      miss(i, f.why || 'Too vague! Say exactly what to change.', { ...cur, dark: !cur.dark, accent: other, layout: cur.layout === 'grid' ? 'list' : 'grid' });
      return;
    }
    const next: MockSpec = { ...cur, ...f.change };
    if (!isRightFix(f, cur)) {
      miss(i, f.why || 'That changed the wrong thing! Look at the design again.', next);
      return;
    }
    soundManager.play('correct');
    haptic('correct');
    setCards(cs => cs.map((c, j) => (j === i ? 'right' : c)));
    setCur(next);
    show(next);
    const remaining = diffKeys(next, target).length;
    setNote({ text: remaining ? `Nice! ${remaining} left.` : 'It matches your mockup! 🎯', good: true });
    if (remaining === 0) later(() => finish(true), 450);
  };

  if (!target) return null;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      <div className="flex items-start justify-center gap-3">
        <div className="flex flex-col items-center gap-1">
          <span className="inline-flex items-center gap-1 text-[10.5px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            <PencilRuler className="h-3 w-3" /> Mockup
          </span>
          <W2Phone className="" doc={designDoc} width={PHONE_W} height={PHONE_H} scale={SCALE} interactive={false} />
        </div>

        <div className="flex flex-col items-center gap-1">
          <span className="inline-flex items-center gap-1 text-[10.5px] font-black uppercase tracking-wider text-violet-600 dark:text-violet-300">
            <Hammer className="h-3 w-3" /> Your page
          </span>
          <div className="relative">
            {shown ? (
              <motion.div key={ver} initial={{ scale: 0.95, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}>
                <W2Phone
                  className=""
                  doc={pageDoc}
                  width={PHONE_W}
                  height={PHONE_H}
                  scale={SCALE}
                  interactive={false}
                  glow={result === 'pass' ? '#22c55e' : note && !note.good && busy ? '#f43f5e' : undefined}
                />
              </motion.div>
            ) : (
              <div className="flex flex-col items-center justify-center gap-2 rounded-[28px] bg-slate-900 px-3" style={{ width: PHONE_W + 14, height: PHONE_H + 14 }}>
                <span className="text-3xl">📄</span>
                <span className="text-center text-[11px] font-bold text-slate-400">Empty page</span>
              </div>
            )}
            <AnimatePresence>
              {note && (busy || result || mode === 'build') && (
                <motion.div
                  key={note.text}
                  initial={{ opacity: 0, y: 8, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className={`absolute inset-x-1 bottom-3 rounded-xl px-2 py-1.5 text-center text-[11px] font-black leading-snug text-white shadow-lg ${note.good ? 'bg-emerald-500' : 'bg-rose-500'}`}
                >
                  {note.text}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {mode === 'build' ? (
        <motion.button
          type="button"
          whileTap={!building && !isChecked ? { scale: 0.96 } : undefined}
          onClick={build}
          disabled={building || isChecked}
          className={`mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-base font-black text-white ${building || isChecked ? 'opacity-50' : 'shadow-[0_5px_0_rgba(0,0,0,.25)]'}`}
          style={{ background: `linear-gradient(135deg, ${colorOf(target.accent).hex}, #7c3aed)` }}
        >
          <Hammer className="h-5 w-5" /> {result === 'pass' ? 'Built!' : building ? 'Building…' : 'Build from design'}
        </motion.button>
      ) : (
        <>
          <div className="mt-2.5 flex items-center justify-between px-1">
            <span className={`rounded-full px-3 py-1 text-[12px] font-black text-white shadow ${left === 0 ? 'bg-emerald-500' : 'bg-violet-600'}`}>
              {left === 0 ? 'All fixed!' : `${left} difference${left > 1 ? 's' : ''} left`}
            </span>
            <span className="flex items-center gap-1">
              {Array.from({ length: maxMisses + 1 }, (_, i) => (
                <span key={i} className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-black ${i < misses ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'}`}>
                  ✕
                </span>
              ))}
            </span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {fixes.map((f, i) => {
              const st = cards[i];
              const used = st !== 'idle';
              return (
                <motion.button
                  key={i}
                  type="button"
                  whileTap={!used && !locked ? { scale: 0.95 } : undefined}
                  animate={st === 'miss' ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
                  onClick={() => tapFix(i)}
                  disabled={used || locked}
                  className={`flex min-h-[40px] items-center gap-1.5 rounded-xl border-2 px-2 py-1.5 text-left text-[11.5px] font-extrabold leading-tight transition-colors ${
                    st === 'right' || st === 'auto'
                      ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300'
                      : st === 'miss'
                      ? 'border-rose-300 bg-rose-50 text-rose-600 opacity-70 dark:border-rose-700 dark:bg-rose-950/40 dark:text-rose-300'
                      : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:shadow-[0_3px_0_#0f172a]'
                  } ${locked && !used ? 'opacity-60' : ''}`}
                >
                  {(st === 'right' || st === 'auto') && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />}
                  {st === 'miss' && <X className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />}
                  <span className="min-w-0">“{f.text}”</span>
                </motion.button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
