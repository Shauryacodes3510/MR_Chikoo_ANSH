import { beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  uid: 'user-1' as string | null,
  reply: { data: null as any, error: null as any },
  calls: [] as any[],
}));

vi.mock('./supabase', () => ({
  isSupabaseConfigured: true,
  supabase: {
    auth: { getSession: async () => ({ data: { session: h.uid ? { user: { id: h.uid } } : null } }) },
    from: (table: string) => ({
      update: (values: any) => ({
        eq: (col: string, val: string) => {
          h.calls.push({ table, values, col, val });
          return { select: () => ({ maybeSingle: async () => h.reply }) };
        },
      }),
    }),
  },
}));

import { syncCertificatePhoto } from './certificate';

const URL_NEW = 'https://example.com/new.jpg';

describe('syncCertificatePhoto', () => {
  beforeEach(() => {
    h.uid = 'user-1';
    h.reply = { data: { cert_code: 'C1', holder_name: 'A', holder_photo_url: URL_NEW, score_percent: 90, paid: true }, error: null };
    h.calls = [];
  });

  it("puts the new photo on the signed-in student's certificate only", async () => {
    expect(await syncCertificatePhoto('a@b.c', URL_NEW)).toBe(true);
    expect(h.calls).toEqual([{ table: 'certificates', values: { holder_photo_url: URL_NEW }, col: 'user_id', val: 'user-1' }]);
  });

  it('clears the photo when it is removed', async () => {
    await syncCertificatePhoto('a@b.c', null);
    expect(h.calls[0].values).toEqual({ holder_photo_url: null });
  });

  it('does nothing without a certificate or a session, and never throws', async () => {
    h.reply = { data: null, error: null };
    expect(await syncCertificatePhoto('a@b.c', URL_NEW)).toBe(false);
    h.reply = { data: null, error: new Error('offline') };
    expect(await syncCertificatePhoto('a@b.c', URL_NEW)).toBe(false);
    h.uid = null;
    h.calls = [];
    expect(await syncCertificatePhoto('a@b.c', URL_NEW)).toBe(false);
    expect(h.calls).toEqual([]);
  });
});
