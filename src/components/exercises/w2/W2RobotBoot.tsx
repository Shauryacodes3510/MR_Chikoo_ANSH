import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Power } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag } from './W2Parts';

/**
 * World 2 reward screen (type `w2_robot_boot`): the kid powers on a part of their robot Chikoo.
 * Unit 1 builds his FACE (a screen), unit 2 his BRAIN, unit 3 his SENSES, unit 4 makes him ALIVE.
 *
 *   { "type": "w2_robot_boot", "question": "...",
 *     "robotBoot": { "part": "face", "step": 1, "total": 10, "levelTag": "...", "message": "Hi! I can see you now!" } }
 */

export interface W2RobotBootConfig {
  part?: 'face' | 'brain' | 'senses' | 'alive';
  step?: number;
  total?: number;
  levelTag?: string;
  message?: string;
}

const PARTS = [
  { id: 'face', label: 'FACE', emoji: '🖥️' },
  { id: 'brain', label: 'BRAIN', emoji: '🧠' },
  { id: 'senses', label: 'SENSES', emoji: '👀' },
  { id: 'alive', label: 'ALIVE', emoji: '⚡' },
] as const;

export default function W2RobotBoot({ config, isChecked, onSelect }: { config?: W2RobotBootConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const part = config?.part || 'face';
  const total = Math.max(1, config?.total ?? 10);
  const step = Math.min(total, Math.max(1, config?.step ?? 1));
  const partIdx = PARTS.findIndex(p => p.id === part);
  const [phase, setPhase] = useState<'off' | 'booting' | 'on'>(isChecked ? 'on' : 'off');
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  const power = () => {
    if (phase !== 'off' || isChecked) return;
    soundManager.play('charge');
    haptic('combo');
    setPhase('booting');
    timers.current.push(window.setTimeout(() => {
      setPhase('on');
      soundManager.play('cheer');
      haptic('complete');
      confetti({ particleCount: 140, spread: 100, origin: { y: 0.55 } });
    }, 1500));
    timers.current.push(window.setTimeout(() => onSelect(true), 2300));
  };

  return (
    <div className="mx-auto flex w-full max-w-[380px] flex-col items-center select-none">
      <W2LevelTag text={config?.levelTag} />

      {/* Robot Chikoo: a screen head on a small body with 4 part slots. */}
      <div className="relative flex flex-col items-center">
        <div className="mb-[-2px] flex flex-col items-center">
          <motion.div
            animate={phase === 'on' ? { backgroundColor: ['#f43f5e', '#facc15', '#22c55e'] } : {}}
            transition={{ repeat: Infinity, duration: 1.5 }}
            className="h-3 w-3 rounded-full bg-slate-400"
          />
          <div className="h-4 w-1 bg-slate-400" />
        </div>
        <div className="relative rounded-[26px] bg-gradient-to-b from-slate-300 to-slate-400 p-2.5 shadow-xl dark:from-slate-500 dark:to-slate-600">
          <div className="relative h-[170px] w-[210px] overflow-hidden rounded-[18px] bg-slate-950">
            <AnimatePresence>
              {phase === 'booting' && (
                <motion.div key="boot" initial={{ opacity: 0 }} animate={{ opacity: [0, 1, 0.3, 1] }} exit={{ opacity: 0 }} transition={{ duration: 1.2 }}
                  className="absolute inset-0 flex flex-col items-center justify-center font-mono text-[11px] text-emerald-400">
                  <p>BOOTING FACE.EXE…</p>
                  <div className="mt-2 h-1.5 w-32 overflow-hidden rounded bg-emerald-950">
                    <motion.div initial={{ width: 0 }} animate={{ width: '100%' }} transition={{ duration: 1.3 }} className="h-full bg-emerald-400" />
                  </div>
                </motion.div>
              )}
              {phase === 'on' && (
                <motion.div key="on" initial={{ opacity: 0, scale: 1.1 }} animate={{ opacity: 1, scale: 1 }} className="absolute inset-0 bg-gradient-to-b from-sky-400 to-indigo-500">
                  <motion.img
                    src="/w2/wave.webp"
                    alt="Chikoo"
                    initial={{ y: 60 }}
                    animate={{ y: 0 }}
                    transition={{ type: 'spring', stiffness: 160, damping: 14 }}
                    className="absolute bottom-[-30px] left-1/2 h-[175px] -translate-x-1/2 object-contain"
                  />
                </motion.div>
              )}
            </AnimatePresence>
            {/* scanlines */}
            <div className="pointer-events-none absolute inset-0 opacity-20" style={{ background: 'repeating-linear-gradient(0deg, rgba(255,255,255,.25) 0 1px, transparent 1px 3px)' }} />
          </div>
        </div>
        <div className="mt-2 flex gap-1.5 rounded-2xl bg-slate-200 p-2 dark:bg-slate-700">
          {PARTS.map((p, i) => {
            const lit = i < partIdx || (i === partIdx && phase === 'on');
            return (
              <div key={p.id} className={`flex w-[58px] flex-col items-center rounded-xl py-1.5 text-[9.5px] font-black ${lit ? 'bg-emerald-500 text-white shadow' : 'bg-white/60 text-slate-400 dark:bg-slate-800 dark:text-slate-500'}`}>
                <span className={`text-base ${lit ? '' : 'grayscale opacity-50'}`}>{p.emoji}</span>
                {p.label}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-4 h-[74px] w-full">
        {phase === 'off' ? (
          <motion.button
            type="button"
            onClick={power}
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ repeat: Infinity, duration: 1.1 }}
            className="mx-auto flex items-center gap-2 rounded-2xl bg-emerald-500 px-6 py-3.5 text-base font-black text-white shadow-[0_5px_0_#047857]"
          >
            <Power className="h-5 w-5" /> Power on
          </motion.button>
        ) : phase === 'on' ? (
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="text-center">
            <p className="text-[15px] font-black text-slate-800 dark:text-white">{config?.message || 'Hi! My screen works!'}</p>
            <div className="mx-auto mt-2 flex w-[230px] items-center gap-2">
              <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                <motion.div initial={{ width: `${((step - 1) / total) * 100}%` }} animate={{ width: `${(step / total) * 100}%` }} transition={{ delay: 0.3, duration: 0.8 }} className="h-full rounded-full bg-emerald-500" />
              </div>
              <span className="text-[11px] font-black text-emerald-600">{PARTS[partIdx]?.label} {step}/{total}</span>
            </div>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}
