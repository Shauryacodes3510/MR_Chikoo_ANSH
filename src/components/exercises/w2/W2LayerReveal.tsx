import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { buildPageDoc, type W2Choice, type W2Stage } from '../../../features/world2/pageKit';
import { KIND_STYLE, W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 concept screen (type `w2_layer_reveal`): the kid taps HTML, then CSS, then JS
 * and watches one page go from plain bones -> dressed up -> working.
 *
 *   { "type": "w2_layer_reveal", "question": "...",
 *     "layerReveal": { "levelTag": "LEVEL 1 · GET IT", "page": { "topic": "food", "color": "orange", "vibe": "fun" } } }
 */

export interface W2LayerRevealConfig {
  levelTag?: string;
  page?: W2Choice;
}

const STEPS: { stage: W2Stage; title: string; says: string }[] = [
  { stage: 'html', title: 'What is on the page', says: 'The words, the picture, the button. Like a skeleton.' },
  { stage: 'css', title: 'How it looks', says: 'Colours, fonts, sizes. The clothes!' },
  { stage: 'js', title: 'What it does', says: 'Tap the button now. JS is the brain.' },
];

export default function W2LayerReveal({ config, isChecked, onSelect }: { config?: W2LayerRevealConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const page: W2Choice = config?.page || { topic: 'food', color: 'orange', vibe: 'fun' };
  const [done, setDone] = useState(0);
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);

  const tap = (i: number) => {
    if (isChecked || i !== done) return;
    soundManager.play(i === 1 ? 'flash' : 'pop');
    haptic('tap');
    setDone(i + 1);
    if (i === 2) timer.current = window.setTimeout(() => onSelect(true), 900);
  };

  const stage: W2Stage | null = done === 0 ? null : STEPS[done - 1].stage;
  const blank = '<!DOCTYPE html><html><body style="margin:0;background:#f1f5f9"></body></html>';

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />
      <div className="flex items-start gap-3">
        <div className="shrink-0">
          <motion.div key={stage || 'none'} initial={{ scale: 0.96, opacity: 0.5 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}>
            <W2Phone doc={stage ? buildPageDoc(page, stage) : blank} width={150} height={250} scale={0.68} interactive={stage === 'js'} />
          </motion.div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          {STEPS.map((s, i) => {
            const st = KIND_STYLE[s.stage];
            const isNext = i === done && !isChecked;
            const isDone = i < done;
            return (
              <motion.button
                key={s.stage}
                type="button"
                onClick={() => tap(i)}
                animate={isNext ? { scale: [1, 1.04, 1] } : { scale: 1 }}
                transition={isNext ? { repeat: Infinity, duration: 1.2 } : undefined}
                className={`rounded-2xl border-2 p-2.5 text-left transition-colors ${
                  isDone
                    ? 'border-transparent bg-slate-800 text-white dark:bg-slate-700'
                    : isNext
                    ? 'border-violet-500 bg-white shadow-[0_4px_0_#7c3aed] dark:bg-slate-800'
                    : 'border-slate-200 bg-slate-50 opacity-50 dark:border-slate-700 dark:bg-slate-800/50'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-black ${st.pill}`}>{st.label}</span>
                  <span className={`text-[12.5px] font-extrabold ${isDone ? 'text-white' : 'text-slate-800 dark:text-slate-100'}`}>{s.title}</span>
                </div>
                {isDone ? (
                  <p className="mt-1 text-[11.5px] font-semibold leading-snug text-slate-300">{s.says}</p>
                ) : isNext ? (
                  <p className="mt-1 text-[11px] font-bold text-violet-600 dark:text-violet-300">Tap to add {st.label}</p>
                ) : null}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
