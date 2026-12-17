import { useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2_COLORS } from '../../../features/world2/pageKit';
import type { MockSpec } from '../../../features/world2/w2Types';
import { DEFAULT_MOCKUP, saveMyMockup } from '../../../features/world2/myMockup';
import { renderMockDoc } from './W2MockupMatch';
import { W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Draw your mockup" screen (type `w2_mockup_draw`, config key `mockupDraw`).
 * The kid designs a screen in 5 small steps (name, colour, header, layout, button); the sketch
 * updates live. "Save my mockup" stores it for Lesson 5 (send it to the AI) and passes.
 */
export interface W2MockupDrawConfig {
  levelTag?: string;
}

type Choice = { label: string; change: Partial<MockSpec>; swatch?: string };

const STEPS: { title: string; cols: number; choices: Choice[] }[] = [
  {
    title: 'Name your app',
    cols: 2,
    choices: [
      { label: '❓ Quiz Time', change: { title: 'Quiz Time', emoji: '❓' } },
      { label: '🐶 Pet Club', change: { title: 'Pet Club', emoji: '🐶' } },
      { label: '🚀 Space Fun', change: { title: 'Space Fun', emoji: '🚀' } },
      { label: '🏏 Cricket Stars', change: { title: 'Cricket Stars', emoji: '🏏' } },
    ],
  },
  {
    title: 'Pick a colour',
    cols: 5,
    choices: W2_COLORS.map(c => ({ label: c.label, change: { accent: c.id }, swatch: c.hex })),
  },
  {
    title: 'Big or small header?',
    cols: 2,
    choices: [
      { label: '🔠 BIG header', change: { headerSize: 'big' } },
      { label: '🔡 Small header', change: { headerSize: 'small' } },
    ],
  },
  {
    title: 'List or cards?',
    cols: 2,
    choices: [
      { label: '☰ List', change: { layout: 'list' } },
      { label: '▦ Cards', change: { layout: 'grid' } },
    ],
  },
  {
    title: 'Pick your button',
    cols: 3,
    choices: [
      { label: 'Start ▶', change: { buttonText: 'Start ▶' } },
      { label: 'Play now', change: { buttonText: 'Play now' } },
      { label: 'Join us', change: { buttonText: 'Join us' } },
    ],
  },
];

export default function W2MockupDraw({ config, isChecked, onSelect }: {
  config?: W2MockupDrawConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const [spec, setSpec] = useState<MockSpec>({ ...DEFAULT_MOCKUP, title: 'My App', emoji: '✨' });
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<(number | null)[]>(() => STEPS.map(() => null));
  const [ver, setVer] = useState(0);
  const [saved, setSaved] = useState(false);
  const done = useRef(false);
  const doc = useMemo(() => renderMockDoc(spec, { sketch: true }), [spec]);
  const allPicked = picked.every(p => p !== null);
  const locked = isChecked || saved;

  const pick = (i: number) => {
    if (locked) return;
    soundManager.play('pop');
    haptic('tap');
    setSpec(s => ({ ...s, ...STEPS[step].choices[i].change }));
    setVer(v => v + 1);
    const next = picked.map((p, j) => (j === step ? i : p));
    setPicked(next);
    const firstOpen = next.findIndex(p => p === null);
    if (firstOpen !== -1) window.setTimeout(() => setStep(firstOpen), 380);
  };

  const save = () => {
    if (locked || !allPicked || done.current) return;
    done.current = true;
    saveMyMockup(spec);
    setSaved(true);
    soundManager.play('cheer');
    haptic('complete');
    confetti({ particleCount: 100, spread: 80, origin: { y: 0.55 } });
    onSelect(true);
  };

  const cur = STEPS[step];

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      <div className="flex flex-col items-center gap-1">
        <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">✏️ Your mockup</span>
        <motion.div key={ver} initial={{ scale: 0.96 }} animate={{ scale: 1 }} transition={{ duration: 0.25 }}>
          <W2Phone className="" doc={doc} width={150} height={222} scale={0.4} interactive={false} glow={saved ? '#22c55e' : undefined} />
        </motion.div>
      </div>

      {saved ? (
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-2xl bg-emerald-500 px-3 py-2.5 text-center text-[14px] font-black text-white">
          Mockup saved! Next lesson, the AI builds it 🤖
        </motion.div>
      ) : (
        <>
          <div className="mt-3 flex items-center justify-between px-1">
            <span className="text-[14px] font-black text-slate-800 dark:text-white">
              <span className="mr-1.5 rounded-full bg-violet-600 px-2 py-0.5 text-[11px] text-white">{step + 1}/{STEPS.length}</span>
              {cur.title}
            </span>
            <span className="flex gap-1">
              {STEPS.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Step ${i + 1}`}
                  onClick={() => !locked && setStep(i)}
                  className={`h-2.5 rounded-full transition-all ${i === step ? 'w-5 bg-violet-600' : picked[i] !== null ? 'w-2.5 bg-emerald-500' : 'w-2.5 bg-slate-300 dark:bg-slate-600'}`}
                />
              ))}
            </span>
          </div>

          <motion.div key={step} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }}
            className="mt-2 grid gap-1.5" style={{ gridTemplateColumns: `repeat(${cur.cols}, minmax(0, 1fr))` }}>
            {cur.choices.map((c, i) => {
              const on = picked[step] === i;
              return (
                <motion.button
                  key={c.label}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => pick(i)}
                  aria-label={c.label}
                  className={`flex min-h-[44px] items-center justify-center gap-1 rounded-xl border-2 px-1.5 text-[13px] font-extrabold transition-colors ${
                    on
                      ? 'border-violet-500 bg-violet-50 text-violet-700 dark:bg-violet-950/50 dark:text-violet-200'
                      : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:shadow-[0_3px_0_#0f172a]'
                  }`}
                >
                  {c.swatch ? (
                    <span className={`h-7 w-7 rounded-full ${on ? 'ring-4 ring-violet-300' : ''}`} style={{ background: c.swatch }} />
                  ) : (
                    <>
                      {on && <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={3} />}
                      {c.label}
                    </>
                  )}
                </motion.button>
              );
            })}
          </motion.div>

          {allPicked && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.96 }}
              onClick={save}
              className="mt-3 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 text-[15px] font-black text-white shadow-[0_4px_0_#065f46]"
            >
              <Check className="h-5 w-5" strokeWidth={3} /> Save my mockup
            </motion.button>
          )}
        </>
      )}
    </div>
  );
}
