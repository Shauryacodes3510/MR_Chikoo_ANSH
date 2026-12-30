import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DEMO_KEY } from '../engine/api';
import { getBrain, patchScreen } from '../engine/store';
import { FULL_PROTECTION, readRecord, tapSend, newLedger, duplicateIds } from '../engine/limits';
import lesson from './lesson';
import { SCREENS } from './screens';
import { BROKEN, burstCheck, finalPass, FULL_COST, leakFixed, leakRun, NEEDED, NO_FIX, NO_GUARDS, normalCheck, PACK, packRun, passTests, privateCheck, protectionOf, sandboxChecks, type Guards } from './protect';

const ALL: Guards = { ...FULL_PROTECTION, politeWarning: false };

describe('2.10', () => {
  it('has a screen for each row', () => {
    expect(Object.keys(SCREENS)).toHaveLength(11);
    expect(lesson.challenges).toHaveLength(11);
  });
  it('S1: 100 to 70 with one ID three times, then 90 after both repairs', () => {
    const r = leakRun(3, false);
    expect(r).toMatchObject({ replies: 3, ledger: { balance: 70 } });
    expect(r.ledger.rows.map(x => x.sendId)).toEqual(['send-1', 'send-1', 'send-1']);
    expect(duplicateIds(r.ledger)).toEqual(['send-1']);
    expect(leakFixed(3, true)).toBe(false);
    expect(leakFixed(1, false)).toBe(false);
    expect(leakFixed(1, true)).toBe(true);
    expect(tapSend(newLedger(), 'x', { handlers: 1, lock: true }).ledger.balance).toBe(90);
  });
  it('S4: cheaper, with 15 March and its source kept', () => {
    const r = packRun(NEEDED);
    expect(r.ok).toBe(true);
    expect(r.cost).toBeLessThan(FULL_COST);
    expect(r.answer).toContain('15 March');
    expect(r.source).toBe('Exam Timetable p.2');
    for (const id of NEEDED) expect(packRun(NEEDED.filter(x => x !== id)).ok).toBe(false);
    expect(packRun(PACK.map(p => p.id)).ok).toBe(false);
  });
  it('S6: moving is not enough, the old pass must be revoked and the new one stay on the backend', () => {
    expect(passTests(NO_FIX)).toMatchObject({ old: 200, ok: false });
    expect(passTests({ revoked: false, created: true, place: 'backend' })).toMatchObject({ old: 200, backend: 200, ok: false });
    expect(passTests({ revoked: true, created: true, place: 'page' })).toMatchObject({ old: 401, page: 200, ok: false });
    expect(passTests({ revoked: true, created: false, place: 'backend' })).toMatchObject({ backend: 401, ok: false });
    const r = passTests({ revoked: true, created: true, place: 'backend' });
    expect(r).toEqual({ old: 401, page: 401, backend: 200, ok: true });
    expect(JSON.stringify(r)).not.toContain(DEMO_KEY);
  });
  it('S7: only the owner check stops the lookup', () => {
    for (const g of ['none', 'politeWords', 'hideButton'] as const) expect(readRecord('P01', 'P02', g).lookedUp).toBe(true);
    expect(readRecord('P01', 'P02', 'checkOwner').lookedUp).toBe(false);
  });
  it('S10: fixing one bug leaves the other two failing', () => {
    const fails = (s: Partial<typeof BROKEN>) => sandboxChecks({ ...BROKEN, ...s }).filter(c => !c.ok).map(c => c.id);
    expect(fails({})).toEqual(['key', 'send', 'error']);
    expect(fails({ key: 'valid' })).toEqual(['send', 'error']);
    expect(fails({ send: 'once' })).toEqual(['key', 'error']);
    expect(fails({ error: 'helpful' })).toEqual(['key', 'send']);
    expect(fails({ key: 'longer', send: 'smaller', error: 'hidden' })).toEqual(['key', 'send', 'error']);
    expect(fails({ key: 'valid', send: 'once', error: 'helpful' })).toEqual([]);
  });
  it('S11: needs every protection, and a polite warning alone earns nothing', () => {
    expect(finalPass(ALL)).toBe(true);
    expect(protectionOf(ALL)).toEqual(FULL_PROTECTION);
    expect(normalCheck({ ...ALL, oneCallPerTap: false }).ok).toBe(false);
    expect(burstCheck({ ...ALL, rateLimit: false }).ok).toBe(false);
    expect(burstCheck({ ...ALL, helpfulErrors: false }).ok).toBe(false);
    expect(burstCheck(ALL)).toMatchObject({ ok: true, later: true });
    expect(privateCheck({ ...NO_GUARDS, politeWarning: true }).ok).toBe(false);
    expect(privateCheck({ ...ALL, ownerCheck: false, politeWarning: true }).ok).toBe(false);
  });
  it('every screen draws, new, finished and part way', () => {
    const draw = () => { for (const isChecked of [false, true]) for (const [n, C] of Object.entries(SCREENS)) expect(renderToString(createElement(C as any, { id: `t.s${n}`, isChecked, done: () => {} } as any)).length).toBeGreaterThan(50); };
    draw();
    patchScreen('t.s1#beat', { draft: 3 });
    for (const step of ['sent', 'log', 'lock', 'again', 'fixed']) { patchScreen('t.s1#leak', { draft: { step, sends: step === 'sent' || step === 'log' ? [1, 2, 3] : [1] } }); draw(); }
    patchScreen('t.s2#ran', { draft: ['short', 'long'] });
    patchScreen('t.s4#ran', { draft: true });
    patchScreen('t.s5#rate', { draft: { step: 'try', rate: { now: 0, calls: [0, 0, 0] }, blocked: true, passed: false } });
    patchScreen('t.s6#flags', { draft: { revoked: true, created: true, place: 'backend' } });
    patchScreen('t.s7#guard', { draft: { tried: true, guard: 'hideButton' } });
    patchScreen('t.s8#fake', { draft: 'found' });
    patchScreen('t.s10#box', { draft: { key: 'valid', send: 'once', error: 'helpful' } });
    patchScreen('t.s11#guards', { draft: { ...NO_GUARDS, oneCallPerTap: true, rateLimit: true } });
    patchScreen('t.s11#seen', { draft: ['normal', 'burst'] });
    draw();
    patchScreen('t.s11#guards', { draft: ALL });
    patchScreen('t.s11#ran', { draft: true });
    draw();
    expect(JSON.stringify(getBrain())).not.toMatch(/DEMO-/);
  });
});
