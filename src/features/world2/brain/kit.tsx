import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { patchScreen, progressOf, useBrain, useDraft } from './engine/store';
import { MODEL_LIST, type ModelId } from './engine/models';
import { DOCS, pageOf, type DocId } from './engine/library';

/** Shared look and behaviour of Unit 2 screens. Everything here works by tap and by keyboard. */

/* ---------- basics ---------- */

const TONE = {
  violet: 'bg-violet-600 text-white shadow-[0_3px_0_#5b21b6]',
  green: 'bg-emerald-600 text-white shadow-[0_3px_0_#065f46]',
  amber: 'bg-amber-400 text-slate-900 shadow-[0_3px_0_#b45309]',
  rose: 'bg-rose-600 text-white shadow-[0_3px_0_#9f1239]',
  // Same white chip as Unit 1.
  plain: 'border-2 border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]',
};
const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';

export function Btn({ children, onClick, tone = 'violet', disabled, full, label, pressed, className = '' }: {
  children: ReactNode; onClick?: () => void; tone?: keyof typeof TONE; disabled?: boolean; full?: boolean; label?: string; pressed?: boolean; className?: string;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} aria-label={label} aria-pressed={pressed}
      className={`min-h-[46px] rounded-2xl px-4 py-2 text-[15px] font-extrabold leading-tight transition-transform active:translate-y-[3px] active:shadow-none disabled:opacity-45 ${TONE[tone]} ${FOCUS} ${full ? 'w-full' : ''} ${className}`}>
      {children}
    </button>
  );
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl border border-slate-200 bg-white p-3.5 text-slate-700 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 ${className}`}>{children}</div>;
}
/** Small quiet text. At most one on a screen. */
export const Note = ({ children }: { children: ReactNode }) => <p className="text-center text-[13px] font-bold leading-snug text-slate-500 dark:text-slate-400">{children}</p>;
/** Quiet label for pretend consoles, answers, keys and launches. Once per screen is enough; `ChatBox` already has it. */
export const PracticeTag = ({ text = 'Practice' }: { text?: string }) => (
  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-400">{text}</span>
);
/** The one big picture of a screen: an emoji or any art, on a soft round glow. */
export function Hero({ children, size = 128, caption }: { children: ReactNode; size?: number; caption?: ReactNode }) {
  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex items-center justify-center rounded-full bg-gradient-to-b from-violet-100 to-sky-50 dark:from-violet-950 dark:to-slate-800" style={{ width: size, height: size, fontSize: size * 0.46, lineHeight: 1 }}>{children}</div>
      {caption && <p className="mt-3 text-[17px] font-extrabold leading-snug text-slate-800 dark:text-white">{caption}</p>}
    </div>
  );
}
/** Shows ONE step of a screen. Change `step` and the old step slides away: steps never pile up. `ask` is that step's instruction. */
export function Stage({ step, ask, children }: { step: string | number; ask?: ReactNode; children: ReactNode }) {
  const ms = useMs(260);
  return (
    <motion.div key={step} initial={ms ? { opacity: 0, x: 18 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: ms / 1000 }} className="grid gap-5">
      {ask && <p aria-live="polite" className="text-center text-[17px] font-extrabold leading-snug text-slate-800 dark:text-white">{ask}</p>}
      {children}
    </motion.div>
  );
}
export interface TileItem { id: string; label: ReactNode; emoji?: ReactNode; sub?: ReactNode }
/** Picture tiles, 2 or 3 in a row: big emoji, one or two words. The default way to offer choices. */
export function Tiles({ items, picked, right, wrong, done = [], onPick, disabled, cols, name = 'Choices' }: {
  items: TileItem[]; picked?: string | null; right?: string | null; wrong?: string | null; done?: string[]; onPick: (id: string) => void; disabled?: boolean; cols?: 2 | 3; name?: string;
}) {
  const three = (cols ?? (items.length === 3 ? 3 : 2)) === 3;
  return (
    <div role="group" aria-label={name} className={`grid gap-3 ${three ? 'grid-cols-3' : 'grid-cols-2'}`}>
      {items.map(o => {
        const look = right === o.id ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950' : wrong === o.id ? '!border-amber-400 !bg-amber-50 dark:!bg-amber-950' : picked === o.id ? '!border-violet-500 !bg-violet-50 dark:!bg-violet-950' : '';
        return (
          <button key={o.id} type="button" aria-pressed={picked === o.id || right === o.id} disabled={disabled} onClick={() => onPick(o.id)}
            className={`relative flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl px-1.5 py-3 text-center text-[14.5px] font-extrabold leading-tight transition-transform active:translate-y-[2px] ${TONE.plain} ${FOCUS} ${look}`}>
            {o.emoji && <span aria-hidden className="text-[34px] leading-none">{o.emoji}</span>}
            <span>{o.label}</span>
            {o.sub && <span className="text-[12px] font-bold text-slate-500 dark:text-slate-400">{o.sub}</span>}
            {(right === o.id || done.includes(o.id)) && <span className="absolute right-2 top-1.5 text-[14px]" aria-label="done">✅</span>}
          </button>
        );
      })}
    </div>
  );
}
/** Movement length in ms: 0 when the learner asked for less motion. */
export function useMs(ms = 300): number { return useReducedMotion() ? 0 : ms; }
/** setTimeout that is cleared when the screen closes. `clear()` cancels everything pending. */
export function useTimers() {
  const t = useRef<number[]>([]);
  const clear = () => { t.current.forEach(x => window.clearTimeout(x)); t.current = []; };
  useEffect(() => clear, []);
  return { after: (ms: number, fn: () => void) => { t.current.push(window.setTimeout(fn, ms)); }, clear };
}
export const good = () => { soundManager.play('correct'); haptic('correct'); };
export const oops = () => { soundManager.play('incorrect'); haptic('wrong'); };
export const tapSound = () => { soundManager.play('pop'); haptic('tap'); };

/* ---------- clue ladder: clue, closer clue, worked example. Never a fail. ---------- */

export interface Help { clues: [string, string]; worked: string }
export interface Misses { count: number; text: string | null; miss: () => void }
/** Saved per screen, so Back and refresh keep the help the learner reached. */
export function useMisses(id: string, help: Help): Misses {
  const s = useBrain();
  const [visible, setVisible] = useState(false);
  const count = s.screens[id]?.misses ?? 0;
  const text = !visible || count === 0 ? null : count === 1 ? help.clues[0] : count === 2 ? help.clues[1] : help.worked;
  return { count, text, miss: () => { oops(); setVisible(true); patchScreen(id, { misses: progressOf(id).misses + 1 }); } };
}
/** Brings new feedback into view: on a phone it often lands below the fold. Quiet on the first draw. */
export function useReveal<T extends HTMLElement>(on: unknown) {
  const ref = useRef<T>(null);
  const first = useRef(on);
  const ms = useMs(1);
  useEffect(() => {
    if (Object.is(first.current, on)) return;
    first.current = on;
    if (on) ref.current?.scrollIntoView({ block: 'nearest', behavior: ms ? 'smooth' : 'auto' });
  }, [on, ms]);
  return ref;
}
export function Clue({ m }: { m: Misses }) {
  const ref = useReveal<HTMLDivElement>(m.count);
  if (!m.text) return null;
  return (
    <div ref={ref} role="status" className="mt-4 scroll-mb-[72px] rounded-2xl bg-amber-50 px-4 py-3 text-center text-[14px] font-bold leading-snug text-amber-900 dark:bg-amber-950/50 dark:text-amber-100">
      <span className="font-extrabold">{m.count >= 3 ? '👀 ' : '💡 '}<span className="sr-only">Clue: </span></span>{m.text}
    </div>
  );
}
export const Win = ({ children }: { children: ReactNode }) => (
  <div role="status" className="mt-4 text-center text-[15px] font-extrabold leading-snug text-emerald-700 dark:text-emerald-300">{children}</div>
);

/** Stable mixed order (same on every visit, different per screen). */
export function mixed<T>(items: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) { h = (Math.imul(h, 1103515245) + 12345) >>> 0; const j = (h >>> 8) % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  if (a.length > 1 && a.every((x, i) => x === items[i])) a.push(a.shift()!);
  return a;
}

/* ---------- ready-made games ---------- */

export interface Option { id: string; label: ReactNode; sub?: ReactNode; emoji?: string }
/** One right answer. A wrong tap gives the next clue and the options stay open. */
export function Choice({ id, options, answer, help, win, onRight, solved, name = 'Choices', keepOrder }: {
  id: string; options: Option[]; answer: string; help: Help; win: ReactNode; onRight: () => void; solved?: boolean; name?: string; keepOrder?: boolean;
}) {
  const m = useMisses(id, help);
  const [picked, setPicked] = useState<string | null>(solved ? answer : null);
  const list = useMemo(() => (keepOrder ? options : mixed(options, id)), [id, keepOrder, options]);
  const right = picked === answer;
  return (
    <div>
      <div role="group" aria-label={name} className="grid gap-3">
        {list.map(o => {
          const state = picked !== o.id ? '' : right ? '!border-emerald-500 !bg-emerald-50 dark:!bg-emerald-950' : '!border-amber-400 !bg-amber-50 dark:!bg-amber-950';
          return (
            <button key={o.id} type="button" aria-pressed={picked === o.id} disabled={right && picked !== o.id}
              onClick={() => { if (right) return; setPicked(o.id); if (o.id === answer) { good(); onRight(); } else m.miss(); }}
              className={`flex min-h-[60px] w-full items-center gap-3 rounded-2xl px-4 py-2.5 text-left text-[15.5px] font-extrabold leading-snug disabled:opacity-50 ${TONE.plain} ${FOCUS} ${state}`}>
              {o.emoji && <span aria-hidden className="text-2xl">{o.emoji}</span>}
              <span className="min-w-0 flex-1">{o.label}{o.sub && <span className="mt-0.5 block text-[12.5px] font-bold text-slate-500 dark:text-slate-400">{o.sub}</span>}</span>
              {picked === o.id && <span aria-hidden>{right ? '✅' : '❌'}</span>}
            </button>
          );
        })}
      </div>
      {right ? <Win>{win}</Win> : <Clue m={m} />}
    </div>
  );
}

export interface Pair { left: string; right: string; emoji?: string }
/** Tap a card, then its partner. Right pairs stay when another one is wrong. Saved as it goes. */
export function Match({ id, pairs, help, win, onRight, leftName = 'Cards', rightName = 'Partners' }: {
  id: string; pairs: Pair[]; help: Help; win: ReactNode; onRight: () => void; leftName?: string; rightName?: string;
}) {
  const m = useMisses(id, help);
  const [got, setGot] = useDraft<string[]>(`${id}#match`, []);
  const [sel, setSel] = useState<string | null>(null);
  const rights = useMemo(() => mixed(pairs.map(p => p.right), `${id}r`), [id, pairs]);
  const all = pairs.every(p => got.includes(p.left));
  const colour = (left: string) => ['!border-violet-400 !bg-violet-50 dark:!bg-violet-950', '!border-sky-400 !bg-sky-50 dark:!bg-sky-950', '!border-amber-400 !bg-amber-50 dark:!bg-amber-950', '!border-emerald-400 !bg-emerald-50 dark:!bg-emerald-950'][pairs.findIndex(p => p.left === left) % 4];
  const cell = `min-h-[64px] w-full rounded-2xl px-2.5 py-2 text-[14px] font-extrabold leading-snug ${TONE.plain} ${FOCUS}`;
  const num = (left: string) => pairs.findIndex(p => p.left === left) + 1;
  return (
    <div>
      <div className="grid grid-cols-2 gap-3">
        <div role="group" aria-label={leftName} className="grid content-start gap-3">
          {pairs.map(p => (
            <button key={p.left} type="button" disabled={got.includes(p.left)} aria-pressed={sel === p.left} onClick={() => { tapSound(); setSel(p.left); }}
              className={`${cell} ${got.includes(p.left) ? colour(p.left) : sel === p.left ? '!border-violet-500 !bg-violet-50 dark:!bg-violet-950' : ''}`}>
              {got.includes(p.left) && <span className="mr-1">{num(p.left)}✓</span>}{p.emoji && <span aria-hidden>{p.emoji} </span>}{p.left}
            </button>
          ))}
        </div>
        <div role="group" aria-label={rightName} className="grid content-start gap-3">
          {rights.map(r => {
            const owner = pairs.find(p => p.right === r)!;
            const ok = got.includes(owner.left);
            return (
              <button key={r} type="button" disabled={ok} onClick={() => {
                if (!sel) { tapSound(); return; }
                if (owner.left === sel) {
                  const next = [...got, sel]; setGot(next); setSel(null); good();
                  if (pairs.every(p => next.includes(p.left))) onRight();
                } else { setSel(null); m.miss(); }
              }} className={`${cell} ${ok ? colour(owner.left) : sel ? 'motion-safe:animate-pulse' : ''}`}>
                {ok && <span className="mr-1">{num(owner.left)}✓</span>}{r}
              </button>
            );
          })}
        </div>
      </div>
      {all ? <Win>{win}</Win> : <>{!m.text && <div className="mt-3"><Note>{sel ? 'Now tap its partner.' : 'Tap a left card first.'}</Note></div>}<Clue m={m} /></>}
    </div>
  );
}

/** Tap the steps in order. The right start is kept after a miss. */
export function Order({ id, steps, help, win, onRight }: { id: string; steps: string[]; help: Help; win: ReactNode; onRight: () => void }) {
  const m = useMisses(id, help);
  const [placed, setPlaced] = useDraft<number>(`${id}#order`, 0);
  const pool = useMemo(() => mixed(steps, id), [id, steps]);
  const all = placed >= steps.length;
  return (
    <div>
      <ol className="mb-3 grid gap-2" aria-label="Your order">
        {steps.map((s, i) => (
          <li key={i} className={`flex min-h-[46px] items-center gap-3 rounded-2xl px-3 text-[14.5px] font-extrabold ${i < placed ? 'bg-emerald-50 text-emerald-900 ring-2 ring-emerald-400 dark:bg-emerald-950 dark:text-emerald-100' : 'border-2 border-dashed border-slate-300 text-slate-400 dark:border-slate-600'}`}>
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-200 text-[12px] text-slate-700 dark:bg-slate-700 dark:text-slate-100">{i + 1}</span>{i < placed ? s : i === placed ? 'Which comes next?' : ''}
          </li>
        ))}
      </ol>
      {!all && <div role="group" aria-label="Steps to place" className="grid gap-2">
        {pool.filter(s => steps.indexOf(s) >= placed).map(s => (
          <Btn key={s} tone="plain" full onClick={() => {
            if (steps[placed] !== s) { m.miss(); return; }
            good(); setPlaced(placed + 1); if (placed + 1 === steps.length) onRight();
          }}>{s}</Btn>
        ))}
      </div>}
      {all ? <Win>{win}</Win> : <Clue m={m} />}
    </div>
  );
}

/** Three-beat opening story: Next, Skip, Replay. When it ends, `children` (the row's action) appears. */
export function Story({ id, beats, children }: { id: string; beats: { art: ReactNode; text: string }[]; children: ReactNode }) {
  const [i, setI] = useDraft<number>(`${id}#beat`, 0);
  const ms = useMs(280);
  if (i >= beats.length) return (
    <div>{children}<button type="button" onClick={() => setI(0)} className={`mx-auto mt-3 block min-h-[44px] px-4 text-[12.5px] font-bold text-slate-400 ${FOCUS}`}>↺ Replay story</button></div>
  );
  return (
    <div>
      <motion.div key={i} initial={ms ? { opacity: 0, x: 24 } : false} animate={{ opacity: 1, x: 0 }} transition={{ duration: ms / 1000 }}>
        <div className="flex min-h-[230px] items-center justify-center">{beats[i].art}</div>
        <p aria-live="polite" className="mx-auto mt-4 min-h-[56px] max-w-[290px] text-center text-[18px] font-extrabold leading-snug text-slate-800 dark:text-white">{beats[i].text}</p>
      </motion.div>
      <div className="mt-4 flex items-center justify-between">
        <button type="button" onClick={() => setI(beats.length)} className={`min-h-[44px] px-3 text-[14px] font-extrabold text-slate-500 dark:text-slate-300 ${FOCUS}`}>Skip</button>
        <span className="text-[13px] font-extrabold text-slate-400" aria-label={`Part ${i + 1} of ${beats.length}`}>{i + 1}/{beats.length}</span>
        <Btn onClick={() => { tapSound(); setI(i + 1); }}>Next ➜</Btn>
      </div>
    </div>
  );
}
/** Existing Chikoo art. */
export const Chikoo = ({ pose = 'wave', size = 140 }: { pose?: 'explain' | 'jump' | 'press' | 'think' | 'thumbs' | 'wave' | 'wow'; size?: number }) => (
  <img src={`/w2/${pose}.webp`} alt="Chikoo" style={{ height: size }} className="object-contain" />
);

/* ---------- chat, sheet, models, documents, path ---------- */

export function Bubble({ from, children }: { from: 'me' | 'chikoo'; children: ReactNode }) {
  return (
    <div className={`flex ${from === 'me' ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-[85%] rounded-2xl px-3 py-2 text-[14.5px] font-bold leading-snug ${from === 'me' ? 'rounded-br-md bg-violet-600 text-white' : 'rounded-bl-md bg-slate-100 text-slate-800 dark:bg-slate-700 dark:text-white'}`}>
        <span className="sr-only">{from === 'me' ? 'You: ' : 'Chikoo: '}</span>{children}
      </div>
    </div>
  );
}
/** A small phone-like chat window. */
export function ChatBox({ title = 'My Chikoo', tag = true, children, footer }: { title?: string; tag?: boolean; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-2 border-b border-slate-100 px-3.5 py-2 text-[14px] font-extrabold text-slate-700 dark:border-slate-800 dark:text-slate-100"><img src="/logo.webp" alt="" className="h-6 w-6 rounded-lg object-cover" /><span className="flex-1">{title}</span>{tag && <PracticeTag />}</div>
      <div aria-live="polite" className="grid min-h-[96px] content-start gap-2.5 p-3.5">{children}</div>
      {footer && <div className="border-t border-slate-200 p-2.5 dark:border-slate-700">{footer}</div>}
    </div>
  );
}
export const Waiting = () => <Bubble from="chikoo"><span className="motion-safe:animate-pulse">Thinking…</span></Bubble>;

/** Bottom sheet / pop-up. Traps focus, closes with Escape unless `locked`. */
export function Sheet({ open, title, onClose, locked, children }: { open: boolean; title: string; onClose?: () => void; locked?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const tid = useId();
  const ms = useMs(240);
  const close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const items = () => [...(box.current?.querySelectorAll<HTMLElement>('button:not([disabled]),input,select,a[href],[tabindex="0"]') ?? [])];
    (items()[0] ?? box.current)?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopPropagation(); if (!locked) close.current?.(); return; }
      if (e.key !== 'Tab') return;
      const all = items(); if (!all.length) { e.preventDefault(); return; }
      const at = all.indexOf(document.activeElement as HTMLElement);
      if (e.shiftKey ? at <= 0 : at === all.length - 1 || at < 0) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => { document.removeEventListener('keydown', onKey, true); before?.focus?.(); };
  }, [open, locked]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[400] flex items-end justify-center bg-slate-950/60" onClick={() => !locked && onClose?.()}>
      <motion.div ref={box} role="dialog" aria-modal="true" aria-labelledby={tid} tabIndex={-1} onClick={e => e.stopPropagation()}
        initial={ms ? { y: 80, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: ms / 1000 }}
        className="max-h-[88vh] w-full font-display max-w-[460px] overflow-y-auto rounded-t-3xl bg-white p-4 pb-[max(20px,env(safe-area-inset-bottom))] text-slate-800 shadow-2xl outline-none dark:bg-slate-900 dark:text-slate-100">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h3 id={tid} className="font-display text-[18px] font-extrabold leading-tight">{title}</h3>
          {!locked && onClose && <button type="button" onClick={onClose} aria-label="Close" className={`h-[44px] w-[44px] shrink-0 rounded-full bg-slate-100 text-lg font-extrabold dark:bg-slate-700 ${FOCUS}`}>✕</button>}
        </div>
        {children}
      </motion.div>
    </div>, document.body);
}

/** The three fictional models, as picture tiles. The coins are the price of one reply. */
export function ModelCards({ picked, onPick, disabled, right, wrong, done }: { picked?: ModelId | null; onPick: (m: ModelId) => void; disabled?: boolean; right?: ModelId | null; wrong?: ModelId | null; done?: ModelId[] }) {
  return (
    <Tiles name="Practice models" cols={3} disabled={disabled} picked={picked} right={right} wrong={wrong} done={done} onPick={id => onPick(id as ModelId)}
      items={MODEL_LIST.map(m => ({ id: m.id, emoji: m.emoji, label: m.name, sub: <><span className="block">{SHORT[m.id]}</span><span className="mt-1 inline-block rounded-full bg-amber-100 px-2 py-0.5 font-extrabold text-amber-900">💰 {m.credits}</span></> }))} />
  );
}
const SHORT: Record<ModelId, string> = { flash: 'Answer only', smart: 'Shows steps', deep: 'Steps + check' };

/** A page of the fictional school papers. `highlight` marks one exact sentence. */
export function SourcePage({ doc, highlight, onLine }: { doc: DocId; highlight?: string | null; onLine?: (sentence: string) => void }) {
  const d = DOCS[doc];
  return (
    <div className="rounded-lg border border-amber-200 bg-[#fffdf5] p-4 text-slate-800 shadow-inner">
      <p className="flex justify-between text-[12px] font-extrabold text-slate-500"><span>{d.emoji} {d.title}</span><span>p.{d.page}</span></p>
      {pageOf(doc).map(c => (
        <p key={c.id} className="mt-3 text-[15px] font-bold leading-relaxed">
          {(c.text.match(/[^.]+(?:\.(?=\S)[^.]+)*\.\s*/g) ?? [c.text]).map(s => s.trim()).map(s => {
            const hit = highlight === s || (!!highlight && highlight === c.text);
            const cls = hit ? 'rounded bg-yellow-300 px-1 ring-2 ring-yellow-500' : '';
            return onLine
              ? <button key={s} type="button" onClick={() => onLine(s)} className={`mr-1 min-h-[44px] rounded text-left underline decoration-dotted underline-offset-4 ${FOCUS} ${cls}`}>{s}</button>
              : <span key={s}><mark className={hit ? cls : 'bg-transparent text-inherit'}>{hit && <span className="sr-only">Highlighted: </span>}{s}</mark> </span>;
          })}
        </p>
      ))}
      <p className="mt-3 text-[11px] font-bold text-slate-400">Fictional school paper</p>
    </div>
  );
}

/** Stops on a route. `at` = where the message is now, `stuck` = where it stopped. Tap a stop to inspect it. */
export function Path({ stops, at, stuck, onStop }: { stops: { id: string; label: string; emoji: string }[]; at: number; stuck?: number | null; onStop?: (id: string) => void }) {
  return (
    <ol aria-label="Message path" className="flex items-stretch justify-between gap-1">
      {stops.map((s, i) => {
        const bad = stuck === i, here = at === i, past = i < at;
        const cls = `flex min-h-[62px] w-full flex-col items-center justify-center rounded-xl px-1 text-[11.5px] font-extrabold leading-tight ring-2 ${bad ? 'bg-rose-50 text-rose-900 ring-rose-500 dark:bg-rose-950 dark:text-rose-100' : here ? 'bg-violet-100 text-violet-900 ring-violet-600 dark:bg-violet-950 dark:text-violet-100' : past ? 'bg-emerald-50 text-emerald-900 ring-emerald-400 dark:bg-emerald-950 dark:text-emerald-100' : 'bg-white text-slate-600 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-600'}`;
        const body = <><span aria-hidden className="text-xl">{bad ? '⛔' : here ? '✉️' : s.emoji}</span>{s.label}<span className="sr-only">{bad ? ' (stopped here)' : here ? ' (message is here)' : past ? ' (passed)' : ''}</span></>;
        return <li key={s.id} className="min-w-0 flex-1">{onStop ? <button type="button" onClick={() => onStop(s.id)} className={`${cls} ${FOCUS}`}>{body}</button> : <div className={cls}>{body}</div>}</li>;
      })}
    </ol>
  );
}

/** Chance bars. `before` draws the older odds as a faint bar behind. */
export function Bars({ odds, before, mark, title }: { odds: Record<string, number>; before?: Record<string, number>; mark?: string | null; title?: string }) {
  const ms = useMs(400);
  return (
    <div>
      {title && <p className="mb-1.5 text-[12.5px] font-bold text-slate-500 dark:text-slate-400">{title}</p>}
      <ul className="grid gap-3">
        {Object.entries(odds).map(([k, v]) => (
          <li key={k} className="grid grid-cols-[92px_1fr_44px] items-center gap-2 text-[14px] font-extrabold">
            <span className="truncate">{mark === k ? '👉 ' : ''}{k}</span>
            <span aria-hidden className="relative h-6 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-700">
              {before && <span className="absolute inset-y-0 left-0 rounded-lg border-2 border-dashed border-slate-400 opacity-70" style={{ width: `${before[k] ?? 0}%` }} />}
              <motion.span className="absolute inset-y-1 left-0 rounded-md bg-violet-500" initial={ms ? { width: 0 } : false} animate={{ width: `${v}%` }} transition={{ duration: ms / 1000 }} />
            </span>
            <span className="text-right">{Math.round(v)}%{before && <span className="sr-only"> (was {Math.round(before[k] ?? 0)}%)</span>}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
