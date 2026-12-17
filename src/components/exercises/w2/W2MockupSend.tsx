import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Paperclip, SendHorizontal } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { DEFAULT_MOCKUP, loadMyMockup } from '../../../features/world2/myMockup';
import { renderMockDoc } from './W2MockupMatch';
import { W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Send your mockup to the AI" screen (type `w2_mockup_send`, config key `mockupSend`).
 * 1) attach the mockup (the one drawn in Lesson 4, or a ready-made one), 2) pick the clear message,
 * 3) send: the AI builds the real page section by section. Always passes (wrong messages just explain).
 */
export interface W2MockupSendConfig {
  levelTag?: string;
  prompts?: { text: string; good: boolean; why?: string }[];
}

const DEFAULT_PROMPTS = [
  { text: 'Make an app', good: false, why: 'Which app? Tell the AI to use your mockup!' },
  { text: 'Build this screen from my mockup. Same colours, same button.', good: true },
  { text: 'Do something cool', good: false, why: 'Cool how? The AI would just guess.' },
];

type Phase = 'attach' | 'write' | 'ready' | 'building' | 'done';

export default function W2MockupSend({ config, isChecked, onSelect }: {
  config?: W2MockupSendConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const mine = useMemo(() => loadMyMockup(), []);
  const spec = mine || DEFAULT_MOCKUP;
  const prompts = config?.prompts?.length ? config.prompts : DEFAULT_PROMPTS;
  const [phase, setPhase] = useState<Phase>('attach');
  const [msg, setMsg] = useState<string | null>(null);
  const [wrong, setWrong] = useState<number[]>([]);
  const [why, setWhy] = useState<string | null>(null);
  const [upto, setUpto] = useState(0);
  const timers = useRef<number[]>([]);
  const done = useRef(false);
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const sketchDoc = useMemo(() => renderMockDoc(spec, { sketch: true }), [spec]);
  const pageDoc = useMemo(() => (upto > 0 ? renderMockDoc(spec, { upto }) : ''), [spec, upto]);
  const locked = isChecked || phase === 'building' || phase === 'done';

  const attach = () => {
    if (locked) return;
    soundManager.play('whoosh');
    haptic('tap');
    setPhase('write');
  };

  const pickPrompt = (i: number) => {
    if (phase !== 'write' || wrong.includes(i)) return;
    const p = prompts[i];
    if (!p.good) {
      soundManager.play('incorrect');
      haptic('wrong');
      setWrong(w => [...w, i]);
      setWhy(p.why || 'Too vague! Say exactly what to build.');
      return;
    }
    soundManager.play('correct');
    haptic('correct');
    setWhy(null);
    setMsg(p.text);
    setPhase('ready');
  };

  const send = () => {
    if (phase !== 'ready' || isChecked) return;
    soundManager.play('whoosh');
    haptic('tap');
    setPhase('building');
    [1, 2, 3].forEach((n, i) => later(() => { setUpto(n); soundManager.play('pop'); }, 700 + i * 750));
    later(() => {
      setPhase('done');
      soundManager.play('cheer');
      haptic('complete');
      confetti({ particleCount: 110, spread: 85, origin: { y: 0.5 } });
      if (!done.current) { done.current = true; onSelect(true); }
    }, 700 + 3 * 750);
  };

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      <div className="flex items-start justify-center gap-3">
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10.5px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
            ✏️ {mine ? 'Your mockup' : 'A mockup'}
          </span>
          <W2Phone className="" doc={sketchDoc} width={140} height={206} scale={0.37} interactive={false} />
        </div>
        <div className="flex flex-col items-center gap-1">
          <span className="text-[10.5px] font-black uppercase tracking-wider text-violet-600 dark:text-violet-300">🤖 AI's page</span>
          {upto > 0 ? (
            <W2Phone className="" doc={pageDoc} width={140} height={206} scale={0.37} interactive={false} glow={phase === 'done' ? '#22c55e' : undefined} />
          ) : (
            <div className="flex flex-col items-center justify-center gap-2 rounded-[28px] bg-slate-900 px-3" style={{ width: 154, height: 220 }}>
              {phase === 'building' ? (
                <motion.span animate={{ rotate: 360 }} transition={{ duration: 1.2, repeat: Infinity, ease: 'linear' }} className="text-3xl">⚙️</motion.span>
              ) : (
                <span className="text-3xl">📄</span>
              )}
              <span className="text-center text-[11px] font-bold text-slate-400">{phase === 'building' ? 'Building…' : 'Empty page'}</span>
            </div>
          )}
        </div>
      </div>

      {/* Chat with the AI */}
      <div className="mt-3 rounded-2xl bg-[#111827] p-2.5 ring-1 ring-white/10">
        <div className="flex flex-col items-end gap-1.5">
          <AnimatePresence>
            {phase !== 'attach' && (
              <motion.div key="file" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-1.5 rounded-xl rounded-br-sm bg-violet-600 px-2.5 py-1.5 text-[12px] font-black text-white">
                <Paperclip className="h-3.5 w-3.5" /> my-mockup.png
              </motion.div>
            )}
            {msg && (
              <motion.div key="msg" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                className="max-w-[85%] rounded-xl rounded-br-sm bg-violet-600 px-2.5 py-1.5 text-[12.5px] font-bold leading-snug text-white">
                {msg}
              </motion.div>
            )}
            {(phase === 'building' || phase === 'done') && (
              <motion.div key="ai" initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }}
                className="self-start rounded-xl rounded-bl-sm bg-white/10 px-2.5 py-1.5 text-[12.5px] font-bold text-slate-100">
                🤖 {phase === 'done' ? 'Done! Your mockup is now a real page.' : 'Got it! Building your screen…'}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {phase === 'attach' && (
          <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={attach} disabled={locked}
            className="mt-1 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-violet-600 text-[15px] font-black text-white shadow-[0_4px_0_#4c1d95]">
            <Paperclip className="h-5 w-5" /> Attach your mockup
          </motion.button>
        )}

        {phase === 'write' && (
          <div className="mt-2">
            <p className="mb-1.5 text-[12px] font-black text-slate-300">💬 Now tell the AI what to build:</p>
            <div className="flex flex-col gap-1.5">
              {prompts.map((p, i) => {
                const bad = wrong.includes(i);
                return (
                  <motion.button key={p.text} type="button" onClick={() => pickPrompt(i)} disabled={bad}
                    animate={bad ? { x: [0, -5, 5, -3, 3, 0] } : { x: 0 }}
                    className={`min-h-[40px] rounded-xl px-2.5 py-1.5 text-left text-[13px] font-bold leading-snug ${
                      bad ? 'bg-rose-500/20 text-rose-300 line-through' : 'bg-white/10 text-white'
                    }`}>
                    “{p.text}”
                  </motion.button>
                );
              })}
            </div>
            {why && <p className="mt-1.5 text-[12.5px] font-bold text-amber-300">💡 {why}</p>}
          </div>
        )}

        {phase === 'ready' && (
          <motion.button type="button" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} whileTap={{ scale: 0.96 }} onClick={send}
            className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 text-[15px] font-black text-white shadow-[0_4px_0_#065f46]">
            Send to AI <SendHorizontal className="h-5 w-5" />
          </motion.button>
        )}
      </div>
    </div>
  );
}
