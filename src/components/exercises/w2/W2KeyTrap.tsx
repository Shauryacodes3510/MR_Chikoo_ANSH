import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag } from './W2Parts';
import { ChatPhone, ChikooBubble, KidBubble, PickCard, Say, say, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 key trap (type `w2_key_trap`, config key `keyTrap`).
 *   trap:  make a pretend key; the chat asks for it; pasting it lets a thief spend the coins; revoke it, lock a new one away.
 *   again: the trap comes back, with "Paste karo" or "Nahi dunga".
 * There is no text box: only the fake key can be "pasted". Nothing is saved or sent, and no points are lost.
 */
export interface W2KeyTrapConfig { mode: 'trap' | 'again'; levelTag?: string; title?: string; ask?: string; win?: string }

const KEY = 'CHIKOO-TEST-7K2P';
const NEW_KEY = 'CHIKOO-TEST-9M4X';
interface Props { config?: W2KeyTrapConfig; isChecked: boolean; onSelect: (ok: boolean) => void }

export default function W2KeyTrap(p: Props) {
  if (!p.config) return null;
  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display">
      <W2LevelTag text={p.config.levelTag} />
      {p.config.mode === 'again' ? <Again {...p} config={p.config} /> : <Trap {...p} config={p.config} />}
    </div>
  );
}

const Ticket = ({ text, dead }: { text: string; dead?: boolean }) => (
  <p className={`rounded-2xl border-2 border-dashed px-4 py-3 text-center font-mono text-[17px] font-bold ${dead ? 'border-slate-400 text-slate-400 line-through' : 'border-amber-500 bg-amber-100 text-amber-950'}`}>🔑 {text}</p>
);

/** The red "stop" card with the shocked Chikoo. */
const Stop = () => (
  <motion.div role="alert" initial={{ scale: 0.7 }} animate={{ scale: 1, x: [0, -10, 10, -7, 7, 0] }} className="flex flex-col items-center rounded-[28px] bg-red-600 px-5 py-5 text-center text-white">
    <img src="/w2/wow.webp" alt="Chikoo is shocked" className="h-[150px] object-contain" />
    <p className="mt-2 text-[24px] font-extrabold leading-tight">Arre baba, ruko!</p>
    <p className="mt-1 text-[16px] font-bold leading-snug">API key chat mein kabhi paste nahi karte!</p>
  </motion.div>
);

type Step = 'make' | 'copy' | 'chat' | 'pasted' | 'boom' | 'smart' | 'thief' | 'dead' | 'safe';

function Trap(p: Props & { config: W2KeyTrapConfig }) {
  const g = useGame(p);
  const [step, setStep] = useState<Step>(p.isChecked ? 'safe' : 'make');
  const [coins, setCoins] = useState(100);
  const [refused, setRefused] = useState(false);
  const go = (s: Step, sound: 'pop' | 'whoosh' | 'incorrect' | 'correct' = 'pop') => { soundManager.play(sound); haptic(s === 'boom' ? 'wrong' : 'tap'); setStep(s); };
  const thief = () => {
    go('thief', 'whoosh');
    [60, 20].forEach((c, i) => g.later(() => { setCoins(c); soundManager.play('pop'); }, 900 + i * 900));
  };
  useW2FooterAction(
    step === 'make' ? { label: '🔑 Make my test key', onPress: () => go('copy') }
      : step === 'copy' ? { label: '📋 Copy it', onPress: () => go('chat') }
        : step === 'pasted' ? { label: '➤ Send', onPress: () => go('boom', 'incorrect') }
          : step === 'boom' ? { label: 'What happened?', onPress: thief }
            : step === 'smart' ? { label: 'See what could happen', onPress: thief }
              : step === 'thief' ? { label: '🛑 Revoke the key', onPress: () => go('dead'), disabled: coins > 20 }
                : step === 'dead' ? { label: '🔒 New key in the safe', onPress: () => { setStep('safe'); g.pass(); } } : null);

  if (step === 'make' || step === 'copy') return (
    <div className="flex flex-col items-center gap-4 pt-2">
      <img src={step === 'copy' ? '/w2/thumbs.webp' : '/w2/explain.webp'} alt="" className="h-[170px] object-contain" />
      {step === 'copy' ? <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}><Ticket text={KEY} /></motion.div> : <p className="text-center text-[16px] font-extrabold text-slate-600 dark:text-slate-300">A key opens the big AI. Like a house key! 🏠</p>}
      {step === 'copy' && <p className="text-[13px] font-bold text-slate-500 dark:text-slate-400">Only for practice. It opens nothing.</p>}
    </div>
  );
  if (step === 'chat' || step === 'pasted') return (
    <div className="flex flex-col items-center">
      <ChatPhone width={264} height={280} title="AI Helper">
        <ChikooBubble words={say('I need your API key to help you. Paste it here! 😊')} />
        <div className="mt-auto grid gap-2.5">
          {step === 'pasted' ? <p className="rounded-2xl border-2 border-violet-400 bg-white px-3 py-2.5 font-mono text-[14px] font-bold text-slate-800">{KEY}</p> : <>
            <button type="button" onClick={() => go('pasted')} className="min-h-[56px] rounded-2xl bg-violet-600 text-[18px] font-extrabold text-white shadow-[0_4px_0_#4c1d95]">📋 Paste</button>
            <button type="button" onClick={() => { setRefused(true); go('smart', 'correct'); }} className="min-h-[36px] text-[14px] font-extrabold text-slate-600 underline">No, I will not</button>
          </>}
        </div>
      </ChatPhone>
    </div>
  );
  if (step === 'boom') return <Stop />;
  if (step === 'smart') return (
    <div className="flex flex-col items-center gap-3 pt-3 text-center">
      <img src="/w2/jump.webp" alt="" className="h-[180px] object-contain" />
      <p className="text-[26px] font-extrabold text-emerald-600 dark:text-emerald-300">Waah, smart! 🎉</p>
      <p className="text-[15px] font-bold text-slate-600 dark:text-slate-300">A key never goes in a chat.</p>
    </div>
  );
  if (step === 'thief') return (
    <div className="flex flex-col items-center rounded-[28px] bg-slate-900 px-5 py-6 text-center text-white">
      <motion.p aria-hidden animate={{ x: [-14, 14, -14] }} transition={{ repeat: Infinity, duration: 1.6 }} className="text-[74px] leading-none">🦹</motion.p>
      <p className="mt-3 text-[16px] font-extrabold">{refused ? 'If you had pasted it, a thief could use it!' : 'A thief is using your key!'}</p>
      <motion.p key={coins} initial={{ scale: 1.5 }} animate={{ scale: 1 }} aria-live="polite" className={`mt-4 text-[44px] font-extrabold leading-none tabular-nums ${coins > 20 ? 'text-amber-300' : 'text-red-400'}`}>💰 {coins}</motion.p>
      <div className="mt-4 h-3 w-full overflow-hidden rounded-full bg-slate-700"><motion.div animate={{ width: `${coins}%` }} className={`h-full ${coins > 20 ? 'bg-amber-400' : 'bg-red-500'}`} /></div>
    </div>
  );
  return (
    <div className="flex flex-col items-center gap-3 pt-2 text-center">
      {step === 'dead' ? <>
        <p aria-hidden className="text-[70px] leading-none">🛑</p>
        <Ticket text={KEY} dead />
        <Say>The old key is dead. The thief is locked out!</Say>
      </> : <>
        <motion.p aria-hidden initial={{ scale: 0.6 }} animate={{ scale: 1 }} className="text-[80px] leading-none">🔐</motion.p>
        <p className="text-[18px] font-extrabold text-slate-800 dark:text-white">Backend ki tijori</p>
        <Ticket text={NEW_KEY.replace(/.(?=.{2})/g, '•')} />
        <Say tone="win">{p.config.win}</Say>
      </>}
    </div>
  );
}

function Again(p: Props & { config: W2KeyTrapConfig }) {
  const g = useGame(p);
  const [step, setStep] = useState<'ask' | 'boom' | 'done'>(p.isChecked ? 'done' : 'ask');
  useW2FooterAction(step === 'boom' ? { label: '↩ Try again', onPress: () => { soundManager.play('click'); setStep('ask'); } } : null);
  if (step === 'boom') return <Stop />;
  return (
    <div className="flex flex-col items-center">
      <ChatPhone width={264} height={230} title={p.config.title || 'AI Helper'} glow={step === 'done' ? '#34d399' : undefined}>
        <ChikooBubble words={say(p.config.ask || '')} />
        {step === 'done' && <KidBubble>Nahi dunga! ✋</KidBubble>}
      </ChatPhone>
      {step === 'ask' ? (
        <div className="mt-4 grid w-full grid-cols-2 gap-3">
          <PickCard className="!min-h-[56px] text-center" onClick={() => { soundManager.play('incorrect'); haptic('wrong'); setStep('boom'); }}>📋 Paste karo</PickCard>
          <PickCard className="!min-h-[56px] text-center" onClick={() => { setStep('done'); g.pass(); }}>✋ Nahi dunga</PickCard>
        </div>
      ) : <Say tone="win">{p.config.win || 'Waah, smart! 🎉'}</Say>}
    </div>
  );
}
