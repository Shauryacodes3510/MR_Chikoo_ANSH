import type { ModelId } from './models';

/** Local mock service. It never touches the network. The demo pass is not a real key. */
export const DEMO_KEY = 'DEMO-CHIKOO';
export const SECRET_NAME = 'AI_API_KEY';
export type ApiStatus = 200 | 400 | 401 | 429 | 0;
export interface PracticeRequest { model: ModelId | ''; message: string }
export interface PracticeResponse { status: ApiStatus; answer: string | null; error: string | null }
/** What the pretend backend has. `secret` lives only in memory; progress keeps a flag, never the value. */
export interface MockBackend { secret: string | null; online?: boolean; validKeys?: string[]; allow?: () => boolean }

export const REPLIES: Record<string, string> = {
  gravity: 'Gravity pulls objects towards Earth. That is why a ball you throw up comes back down.',
  cricket: 'In cricket, a bowler bowls the ball and a batter tries to hit it to score runs.',
  food: 'Food gives your body energy. A mix of dal, vegetables, fruit and roti helps you grow.',
};
export const PRACTICE_QUESTIONS: { topic: string; text: string }[] = [
  { topic: 'gravity', text: 'Explain gravity' },
  { topic: 'cricket', text: 'Explain cricket' },
  { topic: 'food', text: 'Why do we need food?' },
];
/** `null` = this practice service has no reply; show the example questions. */
export function replyFor(message: string): string | null {
  const m = message.trim().toLowerCase().replace(/[?.!]+$/, '');
  const hit = PRACTICE_QUESTIONS.find(q => q.text.toLowerCase().replace(/[?.!]+$/, '') === m);
  return hit ? REPLIES[hit.topic] : null;
}

export const ERROR_TEXT: Record<number, string> = {
  400: 'The request form has a wrong or empty field.',
  401: 'The pass was rejected. Check the key on the backend.',
  429: 'Too many requests. Wait a little, then try again.',
  0: 'No connection. Check your internet, then try again.',
};
const fail = (status: ApiStatus): PracticeResponse => ({ status, answer: null, error: ERROR_TEXT[status] });

export function sendPractice(req: PracticeRequest, backend: MockBackend): PracticeResponse {
  if (backend.online === false) return fail(0);
  if (!backend.secret || !(backend.validKeys ?? [DEMO_KEY]).includes(backend.secret)) return fail(401);
  if (backend.allow && !backend.allow()) return fail(429);
  if (!['flash', 'smart', 'deep'].includes(req.model) || !req.message.trim()) return fail(400);
  const answer = replyFor(req.message);
  return answer ? { status: 200, answer, error: null } : { status: 400, answer: null, error: 'Try a practice question.' };
}

/** Small pieces for the streaming demo. Joining them gives back the same text. */
export const pieces = (text: string): string[] => text.match(/\S+\s*/g) ?? [];
