import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { BOARD_WORD_MAX } from '../plannerTypes';
import { FOCUS } from './Roadmap';

/** Drawn on the board exactly as picked, so these are not translated. */
const WORDS = ['Courage', 'Focus', 'Freedom', 'Growth', 'Shine', 'Discipline', 'जिद्द', 'विश्वास', 'धैर्य', 'हिम्मत'];

/** The big word on the board. `onPick` saves it; '' brings "2027" back. */
export default function BoardWord({ word, busy, onPick }: { word: string; busy: boolean; onPick: (word: string) => void }) {
  const { t } = useTranslation();
  const own = word && !WORDS.includes(word) ? word : '';
  const [draft, setDraft] = useState(own);
  useEffect(() => setDraft(own), [own]);
  const clean = draft.trim().replace(/\s+/g, ' ');

  const pick = (next: string) => {
    if (busy || next === word) return;
    soundManager.play('click');
    haptic('tap');
    onPick(next);
  };
  return (
    <div className="mt-4">
      <h3 className="font-display font-black text-[15px]">{t('Your word for 2027')}</h3>
      <p className={`mt-0.5 text-[12.5px] font-semibold leading-snug ${MUTED}`}>{t('It stands big on your board.')}</p>
      <div role="group" aria-label={t('Your word for 2027')} className="mt-2.5 flex flex-wrap gap-2">
        {['', ...WORDS].map((w) => (
          <button
            key={w}
            type="button"
            aria-pressed={word === w}
            disabled={busy}
            onClick={() => pick(w)}
            className={`min-h-[44px] px-3.5 rounded-full border font-display font-extrabold text-[13px] cursor-pointer disabled:cursor-wait ${FOCUS} ${
              word === w ? 'bg-[#8B35E8] border-[#8B35E8] text-white' : 'bg-[#F7F8FA] dark:bg-[#303030] border-[#E8ECF3] dark:border-slate-700'
            }`}
          >
            {w || '2027'}
          </button>
        ))}
      </div>
      <form className="mt-2.5 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (clean) pick(clean); }}>
        <input
          value={draft}
          maxLength={BOARD_WORD_MAX}
          onChange={(e) => setDraft(e.target.value)}
          aria-label={t('Or write your own word')}
          placeholder={t('Or write your own word')}
          autoComplete="off"
          className={`flex-1 min-w-0 h-12 rounded-2xl border-2 border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#1d1d1d] px-4 text-[16px] font-bold placeholder:text-slate-400 focus:outline-none focus:border-[#8B35E8]`}
        />
        <button
          type="submit"
          aria-label={t('Use this word')}
          disabled={busy || !clean || clean === word}
          className={`w-12 h-12 shrink-0 rounded-2xl bg-[#8B35E8] text-white flex items-center justify-center cursor-pointer disabled:opacity-40 ${FOCUS}`}
        >
          <Check size={20} strokeWidth={3.5} aria-hidden />
        </button>
      </form>
    </div>
  );
}
