import { beforeEach, describe, expect, it } from 'vitest';
import { DEMO_KEY, REPLIES } from '../engine/api';
import { getBrain, patchBrain, patchScreen, reloadBrain } from '../engine/store';
import { BROKEN, dosaAt, EMPTY_FORM, formJson, formOk, lockKey, pickUpKey, placeCard, retrySandbox, RIGHT_FORM, runRequest, TRAP_START, trapStep } from './logic';

const store = new Map<string, string>();
beforeEach(() => {
  store.clear();
  (globalThis as any).localStorage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v), removeItem: (k: string) => void store.delete(k) };
  reloadBrain();
});

describe('secret key trap', () => {
  it('risky choice drafts, is stopped, clears and sends nothing', () => {
    const drafted = trapStep(TRAP_START, 'risky');
    expect(drafted).toMatchObject({ draft: true, stopped: false, sent: 0 });
    expect(trapStep(drafted, 'risky')).toBe(drafted);
    expect(trapStep(drafted, 'stop')).toMatchObject({ draft: false, stopped: true, sent: 0 });
  });
  it('safe choice never drafts', () => {
    const safe = trapStep(TRAP_START, 'safe');
    expect(safe).toMatchObject({ choice: 'safe', draft: false, stopped: false });
    expect(trapStep(safe, 'stop')).toBe(safe);
  });
  it('stores only the flag, through every step and a reload', () => {
    patchBrain({ key: pickUpKey() }); patchBrain({ key: pickUpKey() });
    expect(getBrain().key).toBe('tray');
    reloadBrain();
    expect(getBrain().key).toBe('tray');
    patchBrain({ key: lockKey('tray') });
    patchScreen('w2.u2.l03.s07#form', { draft: RIGHT_FORM });
    patchScreen('w2.u2.l03.s09', { draft: { ...BROKEN, keyFixed: true } });
    expect(getBrain().key).toBe('configured');
    const saved = [...store.values()].join();
    expect(saved).not.toContain(DEMO_KEY);
    expect(saved).not.toContain('WRONG-PASS');
    expect(lockKey('none')).toBe('none');
  });
});

describe('request', () => {
  it('needs both fields the right way round', () => {
    const reversed = placeCard(placeCard(EMPTY_FORM, 'model', 'question'), 'message', 'smart');
    expect(formOk(reversed)).toBe(false);
    expect(runRequest(reversed, 'configured')).toMatchObject({ stuck: 0, response: { status: 400, answer: null } });
    expect(placeCard(reversed, 'model', 'smart')).toEqual(RIGHT_FORM);
    expect(JSON.parse(formJson(RIGHT_FORM))).toEqual({ model: 'Smart', message: 'Explain gravity' });
  });
  it('stops at the backend without a saved key and answers with one', () => {
    expect(runRequest(RIGHT_FORM, 'tray')).toMatchObject({ stuck: 1, response: { status: 401 } });
    expect(runRequest(RIGHT_FORM, 'configured')).toMatchObject({ stuck: null, response: { status: 200, answer: REPLIES.gravity } });
  });
  it('only the key repairs the 401 copy', () => {
    expect(retrySandbox({ ...BROKEN, question: 'Explain cricket', green: true }).status).toBe(401);
    expect(retrySandbox({ ...BROKEN, keyFixed: true }).status).toBe(200);
  });
});

it('dosa goes out and back', () => expect([0, 1, 2, 3, 4].map(dosaAt)).toEqual(['customer', 'waiter', 'kitchen', 'waiter', 'customer']));
