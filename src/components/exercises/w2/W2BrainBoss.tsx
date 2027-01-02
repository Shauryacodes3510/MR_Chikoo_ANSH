import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { ROLES, getMyBot, roleOf, setMyBot } from '../../../features/world2/brainBots';
import { W2LevelTag } from './W2Parts';
import { PickCard, Say, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 boss (type `w2_brain_boss`, config key `brainBoss`).
 *   pick:   choose which AI to build.
 *   launch: tick the last checks, launch (a practice launch: nothing goes online), get the badge.
 */
export interface W2BrainBossConfig { mode: 'pick' | 'launch'; levelTag?: string; checks?: string[]; win?: string }
interface Props { config?: W2BrainBossConfig; isChecked: boolean; onSelect: (ok: boolean) => void }

export default function W2BrainBoss(p: Props) {
  if (!p.config) return null;
  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display">
      <W2LevelTag text={p.config.levelTag} />
      {p.config.mode === 'pick' ? <Pick {...p} /> : <Launch {...p} />}
    </div>
  );
}

const WHAT: Record<string, string> = { study: 'Helps you learn', interview: 'Helps you speak', quiz: 'Asks fun questions', docs: 'Answers from notes' };

function Pick(p: Props) {
  const g = useGame(p);
  const [id, setId] = useState<string | null>(p.isChecked ? getMyBot().role : null);
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        {ROLES.filter(r => WHAT[r.id]).map(r => (
          <PickCard key={r.id} disabled={!!id} state={id === r.id ? 'right' : 'idle'} className="!min-h-[132px] text-center" onClick={() => { soundManager.play('pop'); haptic('tap'); setId(r.id); setMyBot({ role: r.id }); g.later(g.pass, 600); }}>
            <span aria-hidden className="block text-[42px] leading-none">{r.emoji}</span>
            <span className="mt-2 block text-[16px]">{r.label}</span>
            <span className="mt-1 block text-[13px] font-bold text-slate-500 dark:text-slate-400">{WHAT[r.id]}</span>
          </PickCard>
        ))}
      </div>
      <Say tone={id ? 'win' : 'plain'}>{id ? p.config?.win : ''}</Say>
    </>
  );
}

function Launch(p: Props) {
  const checks = p.config?.checks || [];
  const g = useGame(p);
  const [on, setOn] = useState<number[]>(p.isChecked ? checks.map((_, i) => i) : []);
  const [step, setStep] = useState<'check' | '3' | '2' | '1' | 'done'>(p.isChecked ? 'done' : 'check');
  const role = roleOf(getMyBot().role);
  const launch = () => {
    (['3', '2', '1'] as const).forEach((s, i) => g.later(() => { setStep(s); soundManager.play('pop'); haptic('tap'); }, i * 700));
    g.later(() => { setStep('done'); soundManager.play('cheer'); haptic('complete'); confetti({ particleCount: 160, spread: 110, origin: { y: 0.55 } }); }, 2100);
    g.later(g.pass, 3000);
  };
  useW2FooterAction(step === 'check' ? { label: '🚀 Launch', onPress: launch, disabled: on.length < checks.length } : null);
  if (step === 'done') return (
    <div className="flex flex-col items-center pt-1 text-center">
      <motion.div initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 11 }} className="flex h-[188px] w-[188px] flex-col items-center justify-center rounded-full border-[10px] border-amber-400 bg-gradient-to-b from-violet-500 to-fuchsia-500 text-white shadow-xl">
        <span aria-hidden className="text-[66px] leading-none">🧠</span>
        <span className="mt-2 text-[17px] font-extrabold">Brain Maker</span>
      </motion.div>
      <p className="mt-4 text-[19px] font-extrabold text-slate-800 dark:text-white">{role.emoji} Your {role.label} is ready!</p>
      <Say tone="win">{p.config?.win}</Say>
    </div>
  );
  if (step !== 'check') return <motion.p key={step} role="status" initial={{ scale: 2, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="py-16 text-center text-[120px] font-extrabold leading-none text-violet-600 dark:text-violet-300">{step}</motion.p>;
  return (
    <>
      <div className="grid gap-2.5">
        {checks.map((c, i) => <PickCard key={c} disabled={on.includes(i)} state={on.includes(i) ? 'right' : 'idle'} onClick={() => { soundManager.play('pop'); haptic('tap'); setOn([...on, i]); }} className="!min-h-[56px] text-left">{on.includes(i) ? '✅' : '⬜'} {c}</PickCard>)}
      </div>
      <Say>{on.length < checks.length ? 'Tap to check each one.' : 'All set!'}</Say>
    </>
  );
}
