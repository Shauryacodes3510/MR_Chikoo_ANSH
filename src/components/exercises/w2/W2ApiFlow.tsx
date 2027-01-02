import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { cutWord } from '../../../features/world2/nextWord';
import { W2LevelTag } from './W2Parts';
import { PickCard, Say, useGame } from './W2BrainParts';

/**
 * World 2 Unit 2 message journey (type `w2_api_flow`, config key `apiFlow`).
 *   path: a packet moves between stops; the kid taps the glowing stop each time.
 *   cost: the kid taps messages and sees how many tokens (coins) each one needs.
 */
export interface W2ApiFlowConfig {
  mode: 'path' | 'cost';
  levelTag?: string;
  stops?: { emoji: string; label: string }[];
  /** `to` = stop number, `carry` = what the packet shows there, `say` = one short line. The first step is the start. */
  path?: { to: number; carry: string; say: string }[];
  messages?: string[];
  win?: string;
}
interface Props { config?: W2ApiFlowConfig; isChecked: boolean; onSelect: (ok: boolean) => void }

export default function W2ApiFlow(p: Props) {
  if (!p.config) return null;
  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display">
      <W2LevelTag text={p.config.levelTag} />
      {p.config.mode === 'cost' ? <Cost {...p} config={p.config} /> : <Path {...p} config={p.config} />}
    </div>
  );
}

function Path(p: Props & { config: W2ApiFlowConfig }) {
  const { stops = [], path = [] } = p.config;
  const g = useGame(p);
  const [at, setAt] = useState(p.isChecked ? path.length - 1 : 0);
  const over = at === path.length - 1;
  const here = path[at];
  const goal = over ? -1 : path[at + 1].to;
  const tap = (i: number) => {
    if (i !== goal) return;
    soundManager.play('whoosh'); haptic('tap');
    setAt(at + 1);
    if (at + 2 === path.length) g.later(g.pass, 800);
  };
  return (
    <>
      <div className="relative mt-2 rounded-[28px] bg-gradient-to-b from-violet-100 to-sky-50 px-2 pb-5 pt-[88px] dark:from-violet-950 dark:to-slate-800">
        <motion.div className="absolute top-4 z-10 flex w-[112px] justify-center" initial={false} animate={{ left: `calc(${((here.to + 0.5) / stops.length) * 100}% - 56px)` }} transition={{ type: 'spring', stiffness: 90, damping: 15 }}>
          <motion.span key={at} initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="rounded-2xl bg-amber-300 px-2.5 py-2 text-center text-[13.5px] font-extrabold leading-tight text-amber-950 shadow-[0_3px_0_#d97706]">{here.carry}</motion.span>
        </motion.div>
        <div aria-hidden className="absolute left-[16%] right-[16%] top-[124px] border-t-4 border-dotted border-violet-300 dark:border-violet-700" />
        <div className="relative grid" style={{ gridTemplateColumns: `repeat(${stops.length}, 1fr)` }}>
          {stops.map((s, i) => (
            <button key={s.label} type="button" disabled={i !== goal} onClick={() => tap(i)} className="flex flex-col items-center gap-2">
              <motion.span animate={i === goal ? { scale: [1, 1.1, 1] } : { scale: 1 }} transition={i === goal ? { repeat: Infinity, duration: 1.1 } : undefined}
                className={`flex h-[74px] w-[74px] items-center justify-center rounded-3xl border-[3px] bg-white text-[38px] dark:bg-slate-800 ${i === goal ? 'border-violet-500 shadow-[0_4px_0_#7c3aed]' : i === here.to ? 'border-amber-400' : 'border-slate-200 dark:border-slate-600'}`}>{s.emoji}</motion.span>
              <span className="text-[13.5px] font-extrabold text-slate-700 dark:text-slate-200">{s.label}</span>
            </button>
          ))}
        </div>
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : here.say}</Say>
    </>
  );
}

const tokensOf = (s: string) => s.split(' ').flatMap(w => cutWord(w));

function Cost(p: Props & { config: W2ApiFlowConfig }) {
  const list = p.config.messages || [];
  const g = useGame(p);
  const [open, setOpen] = useState<number[]>(p.isChecked ? list.map((_, i) => i) : []);
  const tap = (i: number) => {
    if (open.includes(i)) return;
    soundManager.play('pop'); haptic('tap');
    setOpen([...open, i]);
    if (open.length + 1 === list.length) g.later(g.pass, 900);
  };
  const over = open.length === list.length;
  return (
    <>
      <div className="mt-1 grid gap-3">
        {list.map((m, i) => {
          const n = tokensOf(m).length;
          const on = open.includes(i);
          return (
            <PickCard key={m} disabled={on} onClick={() => tap(i)} state={on ? 'right' : 'idle'} className="text-left">
              <span className="flex items-center justify-between gap-2"><span>💬 {m}</span>{on && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="shrink-0 text-[15px]">{n} {n === 1 ? 'coin' : 'coins'}</motion.span>}</span>
              {on && <span aria-hidden className="mt-2 flex flex-wrap gap-1">{Array.from({ length: n }, (_, k) => <motion.span key={k} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: k * 0.04 }} className="h-[12px] w-[12px] rounded-full bg-amber-400" />)}</span>}
            </PickCard>
          );
        })}
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : '1 token = 1 coin in this game'}</Say>
    </>
  );
}
