import { describe, it, expect, vi, beforeEach } from 'vitest';

const rpc = vi.fn();
vi.mock('../supabase', () => ({ supabase: { rpc: (...a: unknown[]) => rpc(...a) } }));

import {
  cleanName,
  normalizeIndianMobile,
  validateFreeTestProfile,
  mapFreeCertError,
  submitFreeTestCertificate,
  savePendingFreeResult,
  loadPendingFreeResult,
  clearPendingFreeResult,
} from '../freeCertificate';

describe('normalizeIndianMobile', () => {
  it('accepts plain, +91, 91 and leading-0 formats', () => {
    expect(normalizeIndianMobile('9876543210')).toBe('9876543210');
    expect(normalizeIndianMobile('+91 98765 43210')).toBe('9876543210');
    expect(normalizeIndianMobile('919876543210')).toBe('9876543210');
    expect(normalizeIndianMobile('09876543210')).toBe('9876543210');
  });
  it('rejects wrong length or numbers not starting with 6-9', () => {
    expect(normalizeIndianMobile('5876543210')).toBeNull();
    expect(normalizeIndianMobile('987654321')).toBeNull();
    expect(normalizeIndianMobile('98765432101')).toBeNull();
    expect(normalizeIndianMobile('')).toBeNull();
  });
});

describe('validateFreeTestProfile', () => {
  const ok = { name: 'Riya', classLevel: 8, phone: '9876543210', consent: true };
  it('returns no errors for valid input', () => {
    expect(validateFreeTestProfile(ok)).toEqual({});
  });
  it('flags each invalid field', () => {
    const e = validateFreeTestProfile({ name: '   ', classLevel: 5, phone: '123', consent: false });
    expect(Object.keys(e).sort()).toEqual(['classLevel', 'consent', 'name', 'phone']);
    expect(validateFreeTestProfile({ ...ok, classLevel: null }).classLevel).toBeTruthy();
    expect(validateFreeTestProfile({ ...ok, classLevel: 13 }).classLevel).toBeTruthy();
  });
});

describe('cleanName', () => {
  it('collapses spaces, strips control chars, caps at 60', () => {
    expect(cleanName('  Riya   Sharma\u0000 ')).toBe('Riya Sharma');
    expect(cleanName('a'.repeat(100))).toHaveLength(60);
  });
});

describe('mapFreeCertError', () => {
  it('maps known server codes to friendly messages', () => {
    expect(mapFreeCertError('invalid_phone').message).toContain('10-digit');
    expect(mapFreeCertError('rate_limited').code).toBe('rate_limited');
    expect(mapFreeCertError('rate_limited').message).toContain('hour');
  });
  it('maps network and unknown errors', () => {
    expect(mapFreeCertError('TypeError: Failed to fetch').code).toBe('network');
    expect(mapFreeCertError('weird db error 42P01 relation x').code).toBe('unknown');
    expect(mapFreeCertError('weird db error 42P01 relation x').message).not.toContain('42P01');
  });
});

describe('submitFreeTestCertificate', () => {
  const args = { name: ' Riya ', classLevel: 8, phone: '98765 43210', correct: 12, total: 15, consent: true };
  beforeEach(() => rpc.mockReset());

  it('calls the RPC with the p_* params and maps the returned row', async () => {
    rpc.mockResolvedValue({
      data: [
        {
          cert_code: 'CHK-ABCDEF123456',
          holder_name: 'Riya',
          class_level: 8,
          score_percent: 80,
          correct_count: 12,
          total_questions: 15,
          created_at: '2026-12-02T10:00:00Z',
        },
      ],
      error: null,
    });
    const res = await submitFreeTestCertificate(args);
    expect(rpc).toHaveBeenCalledWith('submit_free_test_certificate', {
      p_name: 'Riya',
      p_class: 8,
      p_phone: '98765 43210',
      p_correct: 12,
      p_total: 15,
      p_consent: true,
    });
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.certificate).toMatchObject({ certCode: 'CHK-ABCDEF123456', scorePercent: 80, classLevel: 8 });
  });

  it('returns friendly, retry-aware errors and never throws', async () => {
    rpc.mockResolvedValue({ data: null, error: { message: 'rate_limited' } });
    const limited = await submitFreeTestCertificate(args);
    expect(limited).toMatchObject({ ok: false, code: 'rate_limited', retryable: true });

    rpc.mockResolvedValue({ data: null, error: { message: 'invalid_phone' } });
    const bad = await submitFreeTestCertificate(args);
    expect(bad).toMatchObject({ ok: false, code: 'invalid_phone', retryable: false });

    rpc.mockRejectedValue(new TypeError('Failed to fetch'));
    const offline = await submitFreeTestCertificate(args);
    expect(offline).toMatchObject({ ok: false, code: 'network', retryable: true });

    rpc.mockResolvedValue({ data: [], error: null });
    expect(await submitFreeTestCertificate(args)).toMatchObject({ ok: false, code: 'unknown' });
  });
});

describe('pending result storage', () => {
  const store = new Map<string, string>();
  beforeEach(() => {
    store.clear();
    (globalThis as any).window = {
      localStorage: {
        getItem: (k: string) => (store.has(k) ? store.get(k)! : null),
        setItem: (k: string, v: string) => void store.set(k, v),
        removeItem: (k: string) => void store.delete(k),
      },
    };
  });
  const pending = { name: 'Riya', classLevel: 8, phone: '9876543210', consent: true, correct: 11, total: 15, savedAt: Date.now() };

  it('round-trips and clears', () => {
    savePendingFreeResult(pending);
    expect(loadPendingFreeResult()).toEqual(pending);
    clearPendingFreeResult();
    expect(loadPendingFreeResult()).toBeNull();
  });
  it('drops corrupt, wrong-total and stale entries', () => {
    store.set('chikoo_free_pending_v1', '{not json');
    expect(loadPendingFreeResult()).toBeNull();
    savePendingFreeResult({ ...pending, total: 10 });
    expect(loadPendingFreeResult()).toBeNull();
    savePendingFreeResult({ ...pending, savedAt: Date.now() - 8 * 24 * 60 * 60 * 1000 });
    expect(loadPendingFreeResult()).toBeNull();
  });
});
