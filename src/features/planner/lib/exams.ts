import type { GoalType } from '../plannerTypes';

export type ExamId = 'jee' | 'neet' | 'class10' | 'class12' | 'cuet' | 'olympiad' | 'upsc' | 'govt';

/**
 * Exams with their own chapter by chapter path. They are saved as a normal "studies" goal: the title says which exam
 * it is, so the database needs nothing new. First match wins. name and titles are English keys: translate with t().
 */
export const EXAMS: { id: ExamId; name: string; note: string; titles: string[]; match: RegExp }[] = [
  { id: 'jee', name: 'JEE', note: 'Engineering', titles: ['Crack JEE', 'Get into an IIT for computer science', 'Score 99 percentile in JEE Main', 'Get a top 5000 rank in JEE Advanced', 'Get into a good NIT with JEE Main', 'Finish the JEE syllabus on time'], match: /\bjee\b|\biits?\b|जेईई|आईआईटी|आयआयटी/i },
  { id: 'neet', name: 'NEET', note: 'Medical', titles: ['Crack NEET', 'Score 650+ in NEET', 'Get into AIIMS with NEET', 'Get a government MBBS seat with NEET', 'Finish NCERT Biology twice for NEET'], match: /\bneet\b|नीट/i },
  { id: 'cuet', name: 'CUET', note: 'College entrance', titles: ['Crack CUET', 'Get into Delhi University with CUET', 'Score 95 percentile in CUET', 'Finish my CUET subjects two months early', 'Take 20 mock tests for CUET'], match: /\bcuet\b|सीयूईटी/i },
  { id: 'olympiad', name: 'Olympiad', note: 'Maths and science', titles: ['Win an Olympiad medal', 'Clear the first round of the maths Olympiad', 'Get a top rank in the science Olympiad', 'Solve 100 old Olympiad problems', 'Reach the national level of an Olympiad'], match: /\bolympiads?\b|\bntse\b|ओलंपियाड|ओलिंपियाड|ऑलिम्पियाड/i },
  { id: 'upsc', name: 'UPSC', note: 'Civil services', titles: ['Clear UPSC', 'Become an IAS officer', 'Become an IPS officer', 'Clear UPSC Prelims in my first try', 'Finish the NCERT books for UPSC'], match: /\bupsc\b|\bmpsc\b|\bias\b|\bips\b|यूपीएससी|यूपीएसी|एमपीएससी|आईएएस|आयएएस/i },
  { id: 'govt', name: 'SSC and bank', note: 'Government jobs', titles: ['Clear the SSC exam for a government job', 'Become a bank PO', 'Clear the bank clerk exam', 'Get a railway job through RRB', 'Take 30 mock tests for SSC CGL'], match: /\bssc (?:cgl|chsl|mts|gd)\b|\bssc\b.*\bjob\b|\bbank (?:po|clerk|exam)\b|\bibps\b|\brailway exam\b|\brrb\b|\b(?:government|govt|sarkari) (?:job|exam|naukri)\b|सरकारी नौकरी|सरकारी नोकरी|बैंक परीक्षा|बँक परीक्षा/i },
  { id: 'class12', name: 'Class 12 boards', note: 'Any stream', titles: ['Do great in my Class 12 boards', 'Score 90% in Class 12', 'Top my school in Class 12', 'Score 95 in my best Class 12 subject', 'Solve 10 old papers for each Class 12 subject'], match: /\b(?:class|std|standard|grade) ?(?:12|xii)\b|\b12th\b|\bhsc\b|(?:कक्षा|क्लास) ?(?:12|१२)|(?:12|१२) ?(?:वीं|वी)/i },
  { id: 'class10', name: 'Class 10 boards', note: 'All main subjects', titles: ['Do great in my Class 10 boards', 'Score 90% in Class 10', 'Score 95 in maths in Class 10', 'Get the stream I want after Class 10', 'Finish the Class 10 syllabus two months early'], match: /\b(?:class|std|standard|grade) ?(?:10|x)\b|\b10th\b|\bssc board\b|\bboard exams?\b|(?:कक्षा|क्लास) ?(?:10|१०)|(?:10|१०) ?(?:वीं|वी)|बोर्ड परीक्षा/i },
];

/** The exam a goal is about, or null for an ordinary plan. */
export function examOf(type: GoalType, title: string): (typeof EXAMS)[number] | null {
  if (type !== 'studies' && type !== 'custom' && type !== 'career') return null;
  return EXAMS.find((e) => e.match.test(title.normalize('NFC'))) ?? null;
}
