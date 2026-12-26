import type { useTranslation } from '../../../lib/translation/TranslationContext';
import { safeFirstName, type BoardLabels } from './boardTypes';

type T = ReturnType<typeof useTranslation>['t'];
/** Today's tasks across all dreams. */
export interface TodayCount { done: number; total: number }

/** Every word on the board, in the person's language. With an own word the year moves next to it, so it is never lost. */
export function boardWords(t: T, firstName: string, word: string, today?: TodayCount): BoardLabels {
  const name = safeFirstName(firstName);
  const allDone = !!today && today.total > 0 && today.done >= today.total;
  return {
    heading: word ? (name ? t('{name} in 2027', { name }) : t('My 2027')) : name ? t("{name}'s dreams", { name }) : t('My dreams'),
    title: name ? t("{name}'s dream board", { name }) : t('My dream board'),
    kicker: word ? (word.includes('2027') ? word : `${word} 2027`) : t('My 2027'),
    word,
    footer: t('Made with Mr.Chikoo'),
    overall: t('{percent}% overall'),
    // Nothing planned today: no "0/0".
    ...(today && today.total > 0 ? {
      allDone,
      progress: allDone ? t('All done today · {done}/{total} tasks', { ...today }) : t('{done}/{total} tasks today', { ...today }),
    } : {}),
  };
}
