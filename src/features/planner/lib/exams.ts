import type { GoalType } from '../plannerTypes';

export type ExamId = 'jee' | 'neet' | 'class10' | 'class12' | 'cuet' | 'olympiad' | 'upsc' | 'govt';

/**
 * Exams with their own chapter by chapter path. They are saved as a normal "studies" goal: the title says which exam
 * it is, so the database needs nothing new. First match wins. name and titles are English keys: translate with t().
 */
export const EXAMS: { id: ExamId; name: string; note: string; titles: string[]; match: RegExp }[] = [
  { id: 'jee', name: 'JEE', note: 'Engineering', titles: ['Crack JEE', 'Get into an IIT', 'Clear JEE Main', 'Clear JEE Advanced'], match: /\bjee\b|\biits?\b|जेईई|आईआईटी|आयआयटी/i },
  { id: 'neet', name: 'NEET', note: 'Medical', titles: ['Crack NEET', 'Clear NEET this year'], match: /\bneet\b|नीट/i },
  { id: 'cuet', name: 'CUET', note: 'College entrance', titles: ['Crack CUET', 'Get into my dream college with CUET'], match: /\bcuet\b|सीयूईटी/i },
  { id: 'olympiad', name: 'Olympiad', note: 'Maths and science', titles: ['Win an Olympiad medal', 'Get ready for the maths Olympiad'], match: /\bolympiads?\b|\bntse\b|ओलंपियाड|ओलिंपियाड|ऑलिम्पियाड/i },
  { id: 'upsc', name: 'UPSC', note: 'Civil services', titles: ['Clear UPSC', 'Become an IAS officer', 'Become an IPS officer'], match: /\bupsc\b|\bmpsc\b|\bias\b|\bips\b|यूपीएससी|यूपीएसी|एमपीएससी|आईएएस|आयएएस/i },
  { id: 'govt', name: 'SSC and bank', note: 'Government jobs', titles: ['Clear the SSC exam for a government job', 'Clear the bank exam', 'Get a government job'], match: /\bssc (?:cgl|chsl|mts|gd)\b|\bssc\b.*\bjob\b|\bbank (?:po|clerk|exam)\b|\bibps\b|\brailway exam\b|\brrb\b|\b(?:government|govt|sarkari) (?:job|exam|naukri)\b|सरकारी नौकरी|सरकारी नोकरी|बैंक परीक्षा|बँक परीक्षा/i },
  { id: 'class12', name: 'Class 12 boards', note: 'Any stream', titles: ['Do great in my Class 12 boards', 'Score 90% in Class 12'], match: /\b(?:class|std|standard|grade) ?(?:12|xii)\b|\b12th\b|\bhsc\b|(?:कक्षा|क्लास) ?(?:12|१२)|(?:12|१२) ?(?:वीं|वी)/i },
  { id: 'class10', name: 'Class 10 boards', note: 'All main subjects', titles: ['Do great in my Class 10 boards', 'Score 90% in Class 10'], match: /\b(?:class|std|standard|grade) ?(?:10|x)\b|\b10th\b|\bssc board\b|\bboard exams?\b|(?:कक्षा|क्लास) ?(?:10|१०)|(?:10|१०) ?(?:वीं|वी)|बोर्ड परीक्षा/i },
];

/** The exam a goal is about, or null for an ordinary plan. */
export function examOf(type: GoalType, title: string): (typeof EXAMS)[number] | null {
  if (type !== 'studies' && type !== 'custom' && type !== 'career') return null;
  return EXAMS.find((e) => e.match.test(title.normalize('NFC'))) ?? null;
}
