import type { GoalLevel, GoalType } from '../plannerTypes';
import { examOf } from './exams';

/** Chikoo's second question for each dream. Always four answers, from just starting to far along. English keys: use t(). */
interface Question { ask: string; answers: [string, string, string, string] }

const EXAM: Question = { ask: 'How much of the syllabus is done?', answers: ['Not started yet', 'Just started the syllabus', 'About half is done', 'Revising now'] };
const ANY: Question = { ask: 'How far along are you?', answers: ['Total beginner', "I've tried a little", 'I work on it sometimes', 'I work on it every week'] };
const BY_TYPE: Partial<Record<GoalType, Question>> = {
  startup: { ask: 'How far along are you?', answers: ['Just an idea', 'Making the first version', 'People are trying it', 'I have paying customers'] },
  studies: { ask: 'How often do you study on your own?', answers: ['Almost never', 'I study sometimes', 'I study most days', 'I study every day'] },
  content: { ask: 'How much have you made so far?', answers: ['Nothing yet', 'I made one or two', 'I make something sometimes', 'I make something every week'] },
  fitness: { ask: 'How active are you now?', answers: ['Not active yet', '1 or 2 days a week', '3 or 4 days a week', 'Almost every day'] },
  money: { ask: 'How is your saving going?', answers: ['Not started yet', 'I save sometimes', 'I save every month', 'Almost at my goal'] },
  career: { ask: 'How close are you?', answers: ['Just exploring', 'Learning the skills', 'Doing small projects', 'Applying for jobs or courses'] },
  travel: { ask: 'How far is the plan?', answers: ['Just a dream', 'I picked the place', 'Saving for it', 'The dates are set'] },
  stage: { ask: 'How much have you been on stage?', answers: ['Never', 'Only in front of family or friends', 'Once or twice on a stage', 'Many times on a stage'] },
  home: { ask: 'How far along are you?', answers: ['Not started yet', 'I have a few ideas', 'I do a little sometimes', 'I do something every week'] },
  family: { ask: 'How much time do you give your people now?', answers: ['Very little', 'A little, on some days', 'Some time every week', 'Some time every day'] },
  give: { ask: 'How much do you help now?', answers: ['Not started yet', 'I helped once or twice', 'I help sometimes', 'I help every week'] },
  ride: { ask: 'How close are you?', answers: ['Just a dream', 'I know which one I want', 'Saving for it', 'Almost ready to buy it'] },
};

export const questionFor = (type: GoalType, title: string): Question => (examOf(type, title) ? EXAM : BY_TYPE[type] ?? ANY);

/** The plans know three levels, so the last two answers share one. */
export const ANSWER_LEVELS: GoalLevel[] = ['beginner', 'tried', 'doing', 'doing'];

export const ALL_QUESTIONS = [EXAM, ANY, ...Object.values(BY_TYPE)];
