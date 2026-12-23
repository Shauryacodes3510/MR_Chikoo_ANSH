import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Lightbulb, Target, Wand2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { liveDoc, type LiveLine } from '../../../features/world2/liveCode';
import type { W2LiveEditConfig } from '../../../features/world2/w2Types';
import { liveEditSolution } from '../../../features/world2/correctAnswer';
import { KIND_STYLE, W2LevelTag, W2Phone } from './W2Parts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 live code editing (screen type `w2_live_edit`, config key `liveEdit`).
 * Some values inside the code are tappable pills. Tap one -> pick a new value -> the line
 * changes and the real page re-renders live.
 *   no goals: change every value once -> pass.
 *   goals:    change values to hit the mission, then tap Run to check.
 * An edit with `input` is typed right inside the code (checked: a real colour, a size, a number, short text).
 */

type Edit = W2LiveEditConfig['edits'][number];

/** Check a typed value. Returns the value to put in the code, or an error for the kid. */
function checkTyped(e: Edit, raw: string): { value?: string; error?: string } {
  const v = raw.trim();
  if (!v) return { error: 'Type something first!' };
  switch (e.input) {
    case 'color': {
      const c = v.toLowerCase();
      if (!/^[a-z#0-9]+$/.test(c) || (typeof CSS !== 'undefined' && CSS.supports && !CSS.supports('color', c))) {
        return { error: `The browser doesn't know “${v}”. Try red, gold or pink!` };
      }
      return { value: c };
    }
    case 'size': {
      const m = v.toLowerCase().match(/^(\d{1,3})\s*(px)?$/);
      if (!m) return { error: 'Type a number, like 40px.' };
      const n = Math.min(e.max ?? 120, Math.max(e.min ?? 8, Number(m[1])));
      return { value: `${n}px` };
    }
    case 'number': {
      const min = e.min ?? 1;
      const max = e.max ?? 100;
      if (!/^\d{1,3}$/.test(v) || Number(v) < min || Number(v) > max) return { error: `Type a number from ${min} to ${max}.` };
      return { value: String(Number(v)) };
    }
    default: {
      const t = v.replace(/[<>{}"]/g, '').slice(0, e.max ?? 24).trim();
      return t ? { value: t } : { error: 'Type a few words!' };
    }
  }
}

interface Props {
  config?: W2LiveEditConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

type Seg = { text: string } | { edit: number };

/** Split a line's ORIGINAL code into plain text and edit slots (at each edit's first token match). */
function segmentsFor(code: string, edits: { idx: number; token: string }[]): Seg[] {
  const found = edits
    .map(e => ({ ...e, at: code.indexOf(e.token) }))
    .filter(e => e.at >= 0)
    .sort((a, b) => a.at - b.at);
  const segs: Seg[] = [];
  let pos = 0;
  for (const e of found) {
    if (e.at < pos) continue; // overlapping tokens: keep the first
    if (e.at > pos) segs.push({ text: code.slice(pos, e.at) });
    segs.push({ edit: e.idx });
    pos = e.at + e.token.length;
  }
  if (pos < code.length) segs.push({ text: code.slice(pos) });
  return segs;
}

const PILL_TONE: Record<LiveLine['kind'], { bg: string; under: string; on: string }> = {
  html: { bg: 'bg-orange-400/20 text-orange-200', under: 'decoration-orange-400', on: 'ring-orange-400' },
  css: { bg: 'bg-sky-400/20 text-sky-200', under: 'decoration-sky-400', on: 'ring-sky-400' },
  js: { bg: 'bg-yellow-300/20 text-yellow-100', under: 'decoration-yellow-300', on: 'ring-yellow-300' },
};

export default function W2LiveEdit({ config, isChecked, onSelect }: Props) {
  const lines0: LiveLine[] = config?.lines || [];
  const edits = config?.edits || [];
  const goals = config?.goals && config.goals.length ? config.goals : null;
  const maxMisses = Math.max(0, config?.maxMisses ?? 1);

  const [values, setValues] = useState<string[]>(() => edits.map(e => e.token));
  const [openEdit, setOpenEdit] = useState<number | null>(null);
  const [touched, setTouched] = useState<boolean[]>(() => edits.map(() => false));
  const [renderKey, setRenderKey] = useState(0);
  const [misses, setMisses] = useState(0);
  const [shakeKey, setShakeKey] = useState(0);
  const [status, setStatus] = useState<'edit' | 'miss' | 'pass' | 'fail'>('edit');
  const done = useRef(false);
  const timers = useRef<number[]>([]);
  const [draft, setDraft] = useState('');
  const [inputErr, setInputErr] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (openEdit !== null && edits[openEdit]?.input) { inputRef.current?.focus(); inputRef.current?.select(); } }, [openEdit, edits]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  // Line segments come from the original code, so a value is always replaced in place.
  const segs = useMemo(
    () =>
      lines0.map((ln, li) =>
        segmentsFor(
          ln.code,
          edits.map((e, idx) => ({ idx, token: e.token, line: e.line })).filter(e => e.line === li),
        ),
      ),
    [lines0, edits],
  );

  const lines = useMemo<LiveLine[]>(
    () => lines0.map((ln, li) => ({ ...ln, code: segs[li].map(s => ('text' in s ? s.text : values[s.edit])).join('') })),
    [lines0, segs, values],
  );
  const doc = useMemo(() => (config ? liveDoc(config.base, lines) : ''), [config, lines]);

  const locked = isChecked || done.current;
  const changedAny = values.some((v, i) => v !== edits[i]?.token);
  const doneCount = touched.filter(Boolean).length;

  const pass = () => {
    if (done.current) return;
    done.current = true;
    setOpenEdit(null);
    setStatus('pass');
    soundManager.play('correct');
    haptic('correct');
    timers.current.push(window.setTimeout(() => confetti({ particleCount: 80, spread: 75, origin: { y: 0.6 }, scalar: 0.85 }), 200));
    onSelect(true);
  };

  const openAt = (i: number | null, vals: string[]) => {
    setOpenEdit(i);
    setDraft(i !== null && edits[i]?.input ? vals[i] : '');
    setInputErr(null);
  };

  /** Put a value into the code. Returns all values after the change. */
  const apply = (i: number, v: string): string[] => {
    if (values[i] === v) return values;
    soundManager.play('pop');
    haptic('tap');
    const nextVals = values.map((x, k) => (k === i ? v : x));
    setValues(nextVals);
    setRenderKey(k => k + 1);
    if (status === 'miss') setStatus('edit');
    setTouched(ts => ts.map((t, k) => t || (k === i && v !== edits[i].token)));
    return nextVals;
  };

  /** Check what is typed in the open box and put it into the code. `null` = not valid (the kid sees why). */
  const commitDraft = (): string[] | null => {
    if (openEdit === null || !edits[openEdit]?.input) return values;
    const r = checkTyped(edits[openEdit], draft);
    if (r.error) {
      setInputErr(r.error);
      soundManager.play('incorrect');
      haptic('wrong');
      return null;
    }
    return apply(openEdit, r.value!);
  };

  const tapPill = (i: number) => {
    if (locked || openEdit === i) return;
    const vals = commitDraft();
    if (!vals) return;
    soundManager.play('click');
    haptic('tap');
    openAt(i, vals);
  };

  /** After a change: go to the next value that is still the old one, or finish. */
  const goNext = (vals: string[]) => {
    const next = vals.findIndex((v, k) => v === edits[k].token && !touched[k]);
    openAt(next >= 0 ? next : null, vals);
    if (!goals && next < 0) timers.current.push(window.setTimeout(pass, 450));
  };

  const choose = (i: number, v: string) => {
    if (locked) return;
    const vals = apply(i, v);
    if (goals) openAt(null, vals); else goNext(vals);
  };

  const submitTyped = () => {
    if (locked || openEdit === null) return;
    const vals = commitDraft();
    if (vals) goNext(vals);
  };

  const run = () => {
    if (locked || !goals) return;
    const vals = commitDraft();
    if (!vals) return;
    openAt(null, vals);
    soundManager.play('whoosh');
    haptic('tap');
    setRenderKey(k => k + 1);
    const codeOf = (li: number) => (segs[li] || []).map(s => ('text' in s ? s.text : vals[s.edit])).join('').toLowerCase();
    const ok = goals.every(g => {
      if (g.edit !== undefined && (g.min !== undefined || g.max !== undefined)) {
        const n = parseFloat(vals[g.edit]);
        if (Number.isNaN(n)) return false;
        return (g.min === undefined || n >= g.min) && (g.max === undefined || n <= g.max);
      }
      return (g.anyOf || []).some(a => codeOf(g.line ?? 0).includes(a.toLowerCase()));
    });
    if (ok) {
      pass();
      return;
    }
    const n = misses + 1;
    setMisses(n);
    setShakeKey(k => k + 1);
    soundManager.play('incorrect');
    haptic('wrong');
    if (n > maxMisses) {
      done.current = true;
      setStatus('fail');
      // Let the kid see the wrong page for a moment, then show the right code.
      timers.current.push(window.setTimeout(() => {
        setValues(liveEditSolution(config!));
        setRenderKey(k => k + 1);
      }, 900));
      onSelect(false);
    } else {
      setStatus('miss');
    }
  };

  // The lesson footer shows the one button of this screen.
  // With goals: change every value first, then Run (a half-done Run would only waste a try).
  const runNow = !!goals && (edits.length === 1 || edits.every((_, k) => k === openEdit || touched[k]));
  const typingNew = openEdit !== null && !!edits[openEdit]?.input && !!draft.trim() && draft.trim().toLowerCase() !== values[openEdit].toLowerCase();
  useW2FooterAction(
    locked
      ? null
      : runNow
      ? { label: '▶ Run', onPress: run, disabled: !typingNew && (!changedAny || status === 'miss') }
      : { label: '✅ Change it', onPress: submitTyped, disabled: !typingNew },
  );

  if (!config) return null;

  const open = openEdit !== null ? edits[openEdit] : null;
  const openKind = open ? lines0[open.line]?.kind ?? 'css' : 'css';
  const glow = status === 'pass' ? '#34d399' : status === 'fail' ? '#f87171' : undefined;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />

      {goals && config.goalText && (
        <div className="mb-2 flex items-center gap-1.5 rounded-full border border-violet-300 bg-violet-50 px-3 py-1.5 dark:border-violet-700 dark:bg-violet-950/50">
          <Target className="h-3.5 w-3.5 shrink-0 text-violet-500 dark:text-violet-300" />
          <p className="min-w-0 text-[12px] font-extrabold leading-tight text-violet-800 dark:text-violet-100">{config.goalText}</p>
        </div>
      )}

      {/* Step-by-step help, so a beginner always knows the next tap. */}
      {!locked && status !== 'pass' && (
        <motion.div
          key={openEdit === null ? 'step-tap' : 'step-pick'}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-2 flex items-center gap-2 rounded-xl bg-amber-400/15 px-3 py-2 text-[12.5px] font-extrabold leading-tight text-amber-800 ring-1 ring-amber-400/50 dark:text-amber-200"
        >
          <span className="text-base">{openEdit === null ? '👆' : edits[openEdit]?.input ? '⌨️' : '👇'}</span>
          {openEdit === null
            ? (changedAny ? (runNow ? (status === 'miss' ? 'Tap a word in the code and change it again.' : 'The page changed! Now tap ▶ Run to check.') : 'The page changed! Now tap the next glowing word.') : 'Tap a glowing word in the code.')
            : edits[openEdit]?.input
            ? `Type a new ${edits[openEdit]?.label ?? 'value'} in the white box, then tap ${runNow ? '▶ Run' : '✅ Change it'}.`
            : `Now pick a new ${edits[openEdit]?.label ?? 'value'} below.`}
        </motion.div>
      )}

      {/* Editor */}
      <motion.div
        key={`ed-${shakeKey}`}
        animate={shakeKey ? { x: [0, -7, 7, -5, 5, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
        className="rounded-2xl bg-[#111827] p-2 font-mono text-[11px] leading-[1.4] shadow-inner ring-1 ring-white/5"
      >
        <div className="mb-1 flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
        </div>
        {lines0.map((ln, li) => {
          const st = KIND_STYLE[ln.kind];
          const tone = PILL_TONE[ln.kind];
          return (
            <div key={li} className="rounded-lg px-1.5 py-[3px]">
              <div className="flex items-center gap-2">
              <span className={`shrink-0 rounded px-1 text-[9px] font-black ${st.pill}`}>{st.label}</span>
              <span className={`min-w-0 flex-1 break-all ${st.text}`}>
                {segs[li].map((s, si) =>
                  'text' in s ? (
                    <span key={si}>{s.text}</span>
                  ) : openEdit === s.edit && edits[s.edit].input && !locked ? (
                    <input
                      key={si}
                      ref={inputRef}
                      value={draft}
                      onChange={e => { setDraft(e.target.value.slice(0, 30)); setInputErr(null); }}
                      onKeyDown={e => { if (e.key === 'Enter') { if (!typingNew) return; if (runNow) run(); else submitTyped(); } }}
                      inputMode={edits[s.edit].input === 'number' ? 'numeric' : 'text'}
                      aria-label={`New ${edits[s.edit].label}`}
                      placeholder={edits[s.edit].token}
                      autoCapitalize="off"
                      autoCorrect="off"
                      autoComplete="off"
                      spellCheck={false}
                      className={`mx-0.5 inline-block max-w-full rounded-md border-2 bg-white px-1 py-0.5 font-mono text-[12.5px] font-bold text-slate-900 outline-none select-text placeholder:text-slate-400 ${inputErr ? 'border-rose-400' : 'border-violet-400'}`}
                      style={{ width: `${Math.max(6, draft.length + 2)}ch` }}
                    />
                  ) : (
                    <motion.button
                      key={si}
                      type="button"
                      onClick={() => tapPill(s.edit)}
                      disabled={locked}
                      animate={
                        !locked && !touched[s.edit] && openEdit !== s.edit
                          ? { boxShadow: ['0 0 0 0 rgba(255,255,255,0)', '0 0 0 3px rgba(255,255,255,.18)', '0 0 0 0 rgba(255,255,255,0)'] }
                          : { boxShadow: '0 0 0 0 rgba(255,255,255,0)' }
                      }
                      transition={{ duration: 1.6, repeat: Infinity }}
                      className={`mx-0.5 inline-block min-h-[26px] min-w-[32px] rounded-md px-1.5 py-[3px] text-center text-[12.5px] font-bold underline decoration-dashed decoration-2 underline-offset-[3px] ${tone.bg} ${tone.under} ${
                        openEdit === s.edit ? `ring-2 ${tone.on}` : ''
                      } ${touched[s.edit] ? 'text-white' : ''}`}
                    >
                      {values[s.edit]}
                    </motion.button>
                  ),
                )}
              </span>
              </div>
              {inputErr && open?.line === li && <p className="ml-[34px] mt-0.5 font-sans text-[11px] font-bold leading-tight text-rose-300">{inputErr}</p>}
              {ln.note && <p className="ml-[34px] mt-0.5 font-sans text-[10.5px] font-bold leading-tight text-slate-400">↳ {ln.note}</p>}
            </div>
          );
        })}
      </motion.div>

      {/* Choice row for the tapped value (typed values are edited inside the code) */}
      <AnimatePresence initial={false}>
        {open && !open.input && openEdit !== null && !locked && (
          <motion.div
            key={`row-${openEdit}`}
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-1.5 flex items-center gap-1.5 overflow-x-auto pb-1">
              <span className={`shrink-0 rounded-lg px-2 py-1 text-[11px] font-black ${KIND_STYLE[openKind].pill}`}>{open.label}:</span>
              {(open.choices || []).map(c => {
                const on = values[openEdit] === c;
                return (
                  <motion.button
                    key={c}
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onClick={() => choose(openEdit, c)}
                    className={`min-h-[36px] shrink-0 rounded-xl border-2 px-2.5 font-mono text-[12px] font-bold transition-colors ${
                      on
                        ? 'border-violet-500 bg-violet-600 text-white shadow-[0_3px_0_#4c1d95]'
                        : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]'
                    }`}
                  >
                    {c}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page + side panel */}
      <div className="mt-2 flex items-start gap-2.5">
        <div className="relative shrink-0">
          <W2Phone className="" doc={doc} width={150} height={214} scale={0.64} glow={glow} interactive />
          <AnimatePresence>
            {renderKey > 0 && (
              <motion.div
                key={renderKey}
                initial={{ opacity: 0.55 }}
                animate={{ opacity: 0 }}
                transition={{ duration: 0.45 }}
                className="pointer-events-none absolute inset-[7px] rounded-[22px] bg-white"
              />
            )}
          </AnimatePresence>
          {status === 'pass' && (
            <motion.span
              initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
              animate={{ opacity: 1, scale: 1, rotate: -4 }}
              className="absolute -left-1 -top-1 rounded-xl bg-emerald-500 px-2 py-0.5 text-[11px] font-black text-white shadow-lg"
            >
              {goals ? 'Mission done! 🎯' : 'You changed it! ✨'}
            </motion.span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-2 pt-1">
          {!goals ? (
            <>
              <p className="text-[10.5px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Change each one</p>
              <div className="flex flex-col gap-1">
                {edits.map((e, i) => (
                  <button
                    key={i}
                    type="button"
                    disabled={locked}
                    onClick={() => tapPill(i)}
                    className={`flex min-h-[36px] items-center gap-1.5 rounded-xl border-2 px-2 text-left text-[12px] font-extrabold transition-colors ${
                      touched[i]
                        ? 'border-emerald-400 bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-200'
                        : openEdit === i
                        ? 'border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-500/15 dark:text-violet-200'
                        : 'border-slate-200 bg-white text-slate-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}
                  >
                    {touched[i] ? <CheckCircle2 className="h-4 w-4 shrink-0" /> : <Wand2 className="h-4 w-4 shrink-0 opacity-70" />}
                    <span className="truncate">{e.label}</span>
                  </button>
                ))}
              </div>
              <p className="text-[11px] font-bold text-slate-500 dark:text-slate-400">
                {doneCount}/{edits.length} changed
              </p>
            </>
          ) : (
            <>
              <div className="flex gap-1">
                {Array.from({ length: maxMisses + 1 }, (_, i) => (
                  <span key={i} className={`h-1.5 flex-1 rounded-full ${i < misses ? 'bg-rose-400' : 'bg-violet-300 dark:bg-violet-700'}`} />
                ))}
              </div>
              {!changedAny && status === 'edit' && (
                <p className="text-[11px] font-bold leading-snug text-slate-500 dark:text-slate-400">Change the code first, then tap ▶ Run.</p>
              )}
            </>
          )}

          <AnimatePresence mode="wait">
            {status === 'miss' && (
              <motion.div key="miss" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex items-start gap-1.5 rounded-xl bg-amber-50 px-2 py-1.5 dark:bg-amber-500/15">
                <Lightbulb className="mt-px h-3.5 w-3.5 shrink-0 text-amber-500" />
                <p className="text-[11px] font-bold leading-snug text-amber-800 dark:text-amber-200">
                  {config.hint || 'Not quite! Check the mission again.'}
                </p>
              </motion.div>
            )}
            {status === 'pass' && (
              <motion.p key="pass" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[11.5px] font-bold leading-snug text-slate-600 dark:text-slate-300">
                You changed the code and the page changed too! 👈
              </motion.p>
            )}
            {status === 'fail' && (
              <motion.p key="fail" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="text-[11.5px] font-bold leading-snug text-rose-500">
                Not this time. Now the code shows the right answer 👆
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
