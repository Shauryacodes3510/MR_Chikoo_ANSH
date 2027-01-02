import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { cutWord } from '../../../features/world2/nextWord';
import { W2LevelTag } from './W2Parts';
import { Say } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 token cutter (type `w2_token_cut`, config key `tokenCut`): the kid cuts text into tokens,
 * then cuts a word they type. The typed word is never saved or sent.
 */
export interface W2TokenCutConfig { levelTag?: string; cards: string[][]; win?: string }

const TONES = ['bg-violet-200 text-violet-950', 'bg-amber-200 text-amber-950', 'bg-sky-200 text-sky-950', 'bg-emerald-200 text-emerald-950', 'bg-pink-200 text-pink-950'];

export default function W2TokenCut({ config, isChecked, onSelect }: { config?: W2TokenCutConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const cards = config?.cards || [];
  const [at, setAt] = useState(isChecked ? cards.length - 1 : 0);
  const [cut, setCut] = useState(isChecked);
  const [word, setWord] = useState('');
  const timer = useRef<number | null>(null);
  useEffect(() => () => { if (timer.current) window.clearTimeout(timer.current); }, []);
  const mine = at >= cards.length;
  const pieces = mine ? cutWord(word) : cards[at];
  const whole = pieces.join('');
  const snip = () => {
    if (cut || !pieces.length) return;
    soundManager.play('flash'); haptic('correct');
    setCut(true);
    if (mine) timer.current = window.setTimeout(() => onSelect(true), 700);
  };
  const next = () => { soundManager.play('click'); setAt(at + 1); setCut(false); };
  useW2FooterAction(isChecked || (mine && cut) ? null : cut ? { label: at === cards.length - 1 ? 'Now my word ➜' : 'Next ➜', onPress: next } : { label: '✂️ Cut it', onPress: snip, disabled: !pieces.length });

  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display">
      <W2LevelTag text={config?.levelTag} />
      <div className="mt-3 flex min-h-[190px] flex-col items-center justify-center rounded-[28px] bg-gradient-to-b from-violet-100 to-sky-50 px-4 py-6 dark:from-violet-950 dark:to-slate-800">
        {mine && !cut ? (
          <label className="w-full max-w-[240px] text-center text-[15px] font-extrabold text-slate-600 dark:text-slate-300">
            Type any long word
            <input value={word} onChange={e => setWord(e.target.value.replace(/[^\p{L}\p{M}]/gu, '').slice(0, 16))} onKeyDown={e => { if (e.key === 'Enter') snip(); }}
              placeholder="watermelon" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
              className="mt-3 block h-[56px] w-full select-text rounded-2xl border-2 border-violet-400 bg-white px-3 text-center text-[22px] font-extrabold text-slate-900 outline-none placeholder:text-slate-300 focus:ring-4 focus:ring-violet-200" />
          </label>
        ) : cut ? (
          <p aria-label={`Cut into ${pieces.length}: ${pieces.join(', ')}`} className="flex flex-wrap justify-center gap-2.5">
            {pieces.map((t, i) => (
              <motion.span key={`${at}${i}`} initial={{ x: -i * 6, scale: 0.9 }} animate={{ x: 0, scale: 1, rotate: i % 2 ? 2 : -2 }} transition={{ type: 'spring', stiffness: 300, damping: 12 }}
                className={`rounded-xl px-3 py-2 text-[24px] font-extrabold shadow-[0_3px_0_rgba(0,0,0,.12)] ${TONES[i % TONES.length]}`}>{t.trim()}</motion.span>
            ))}
          </p>
        ) : (
          <motion.p key={at} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="text-center text-[28px] font-extrabold text-slate-800 dark:text-white">{whole}</motion.p>
        )}
      </div>
      <Say tone={cut ? 'win' : 'plain'}>{cut ? (isChecked || mine ? config?.win : `${pieces.length} tokens!`) : mine ? '' : `${at + 1} of ${cards.length}`}</Say>
    </div>
  );
}
