import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag } from './W2Parts';
import { CARD, ChatPhone, ChikooBubble, KidBubble, PickCard, Say, say, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 memory lab (type `w2_memory`, config key `memory`).
 *   bag:    chat memory. The bag holds `size` messages; the oldest falls out, so Chikoo forgets the first one.
 *   drawer: saved memory. Chikoo asks first, remembers in a new chat, and forgets when the kid deletes it.
 */
export interface W2MemoryConfig { mode: 'bag' | 'drawer'; levelTag?: string; size?: number; messages?: string[]; ask?: string; win?: string }
interface Props { config?: W2MemoryConfig; isChecked: boolean; onSelect: (ok: boolean) => void }

export default function W2Memory(p: Props) {
  if (!p.config) return null;
  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display">
      <W2LevelTag text={p.config.levelTag} />
      {p.config.mode === 'bag' ? <Bag {...p} config={p.config} /> : <Drawer {...p} />}
    </div>
  );
}

function Bag(p: Props & { config: W2MemoryConfig }) {
  const { messages = [], size = 3, ask } = p.config;
  const g = useGame(p);
  const [n, setN] = useState(p.isChecked ? messages.length : 0);
  const [asked, setAsked] = useState(p.isChecked);
  const kept = messages.slice(Math.max(0, n - size), n);
  const lost = Math.max(0, n - size);
  const full = n === messages.length;
  useW2FooterAction(asked ? null : full
    ? { label: `💬 ${ask}`, onPress: () => { soundManager.play('whoosh'); setAsked(true); g.later(g.pass, 1200); } }
    : { label: '➤ Send a message', onPress: () => { soundManager.play(n >= size ? 'whoosh' : 'pop'); haptic('tap'); setN(n + 1); } });
  return (
    <>
      <div className="relative mx-auto mt-2 max-w-[320px] rounded-[32px] bg-gradient-to-b from-amber-600 to-amber-800 px-4 pb-4 pt-9">
        <div aria-hidden className="absolute left-1/2 top-[-12px] h-6 w-20 -translate-x-1/2 rounded-t-full border-[6px] border-b-0 border-amber-800" />
        <p className="absolute left-0 right-0 top-2 text-center text-[14px] font-extrabold text-amber-50">🎒 Chat memory {kept.length}/{size}</p>
        <div className="grid content-end gap-2 overflow-hidden" style={{ minHeight: size * 50 }}>
          <AnimatePresence mode="popLayout" initial={false}>
            {kept.map(m => <motion.p key={m} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, x: -140, rotate: -12 }} className="flex min-h-[42px] items-center rounded-xl bg-white px-3 text-[14.5px] font-extrabold text-slate-800">{m}</motion.p>)}
          </AnimatePresence>
        </div>
      </div>
      <p className="mt-3 min-h-[22px] text-center text-[14px] font-extrabold text-red-600 dark:text-red-300">{lost > 0 && <>💨 Fell out: {messages.slice(0, lost).map(m => `“${m}”`).slice(0, 2).join(', ')}</>}</p>
      {asked ? <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="mt-3 grid gap-2 rounded-2xl bg-violet-100 p-3 dark:bg-violet-950"><KidBubble>{ask}</KidBubble><ChikooBubble words={say('Umm… I forgot! 😅')} /></motion.div> : null}
      <Say tone={asked ? 'win' : 'plain'}>{asked ? p.config.win : full ? 'Now ask me!' : n === 0 ? 'The bag is empty.' : n >= size ? 'The bag is full!' : ''}</Say>
    </>
  );
}

type Step = 'ask' | 'kept' | 'no' | 'recall' | 'blank' | 'gone';

function Drawer(p: Props) {
  const g = useGame(p);
  const [step, setStep] = useState<Step>(p.isChecked ? 'gone' : 'ask');
  const [again, setAgain] = useState(false);
  const go = (s: Step) => { soundManager.play('pop'); haptic('tap'); setStep(s); };
  useW2FooterAction(
    step === 'kept' ? { label: '✨ New chat', onPress: () => go('recall') }
      : step === 'no' ? { label: '✨ New chat', onPress: () => go('blank') }
        : step === 'blank' ? { label: '↩ Try yes', onPress: () => { setAgain(true); go('ask'); } }
          : step === 'recall' ? { label: '🗑️ Delete this memory', onPress: () => { setStep('gone'); g.pass(); } } : null);
  const inside = step === 'kept' || step === 'recall';
  const fresh = step === 'recall' || step === 'blank' || step === 'gone';
  return (
    <>
      <div className="flex justify-center">
        <ChatPhone width={264} height={196} title={fresh ? 'Chikoo · New chat' : 'Chikoo'} glow={step === 'gone' ? '#34d399' : undefined}>
          <KidBubble>{fresh ? 'What do I like?' : 'I like cricket!'}</KidBubble>
          <ChikooBubble key={step} words={say({ ask: 'Can I remember that for next time?', kept: 'Saved! Thank you. 💙', no: 'Okay! I will not save it. 👍', recall: 'You like cricket! 🏏', blank: 'I do not know. You said no!', gone: 'I do not know. You deleted it!' }[step])} />
        </ChatPhone>
      </div>
      <div className={`mx-auto mt-4 flex min-h-[64px] max-w-[278px] items-center gap-3 px-4 ${CARD} ${inside ? 'border-violet-500' : 'border-dashed border-slate-300 dark:border-slate-600'}`}>
        <span aria-hidden className="text-[32px]">🗄️</span>
        <span className="text-[14.5px] leading-tight">{inside ? <motion.span initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} className="inline-block rounded-lg bg-amber-200 px-2 py-1 text-amber-950">Likes cricket 🏏</motion.span> : 'Empty drawer'}</span>
      </div>
      {step === 'ask' && <div className="mt-4 grid grid-cols-2 gap-3"><PickCard className="text-center" onClick={() => go('kept')}>👍 Yes, save it</PickCard><PickCard className="text-center" disabled={again} onClick={() => go('no')}>✋ No</PickCard></div>}
      <Say tone={step === 'gone' ? 'win' : 'plain'}>{step === 'gone' ? p.config?.win : step === 'recall' ? 'A new chat, and it still knows!' : ''}</Say>
    </>
  );
}
