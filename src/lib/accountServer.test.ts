import { describe, expect, it } from 'vitest';
import {
  cleanAiReport,
  cleanDeletionRequest,
  deleteUserAccount,
  nonCascadingDeletes,
} from '../../server_account';

const UID = '11111111-2222-3333-4444-555555555555';

/** Minimal fake of the supabase-js client: records calls, returns scripted errors. */
function fakeClient(opts: {
  files?: string[];
  tableErrors?: Record<string, any>;
  deleteUserError?: any;
  listError?: any;
} = {}) {
  const calls: string[] = [];
  const client = {
    storage: {
      from: (bucket: string) => ({
        list: async (prefix: string) => {
          calls.push(`list:${bucket}/${prefix}`);
          return { data: opts.listError ? null : (opts.files || []).map((name) => ({ name })), error: opts.listError || null };
        },
        remove: async (paths: string[]) => {
          calls.push(`remove:${paths.join(',')}`);
          return { data: [], error: null };
        },
      }),
    },
    from: (table: string) => ({
      delete: () => ({
        in: async (col: string, values: string[]) => {
          calls.push(`delete:${table}.${col}=${values.join('|')}`);
          return { error: opts.tableErrors?.[table] || null };
        },
      }),
    }),
    auth: {
      admin: {
        deleteUser: async (id: string) => {
          calls.push(`deleteUser:${id}`);
          return { data: null, error: opts.deleteUserError || null };
        },
      },
    },
  };
  return { client, calls };
}

describe('deleteUserAccount', () => {
  it('removes the photo, non-cascading rows, then the auth user', async () => {
    const { client, calls } = fakeClient({ files: ['avatar.jpg'] });
    const out = await deleteUserAccount(client, UID, 'kid@example.com');
    expect(out.ok).toBe(true);
    expect(calls).toContain(`remove:${UID}/avatar.jpg`);
    expect(calls).toContain(`delete:arena_submissions.user_id=${UID}`);
    expect(calls).toContain(`delete:user_celebration_queue.user_id=${UID}|kid@example.com`);
    expect(calls).toContain(`delete:profiles_backup_nov25.id=${UID}`);
    expect(calls).toContain('delete:redemption_requests.user_email=kid@example.com');
    expect(calls[calls.length - 1]).toBe(`deleteUser:${UID}`);
  });

  it('reports failure when auth deleteUser returns an error (no fake success)', async () => {
    const { client } = fakeClient({ deleteUserError: { message: 'Database error deleting user' } });
    const out = await deleteUserAccount(client, UID, 'kid@example.com');
    expect(out.ok).toBe(false);
    expect(out.steps.find((s) => s.step === 'auth:deleteUser')?.ok).toBe(false);
  });

  it('does not delete the auth user when a data step fails', async () => {
    const { client, calls } = fakeClient({ tableErrors: { arena_submissions: { code: '42501', message: 'denied' } } });
    const out = await deleteUserAccount(client, UID, 'kid@example.com');
    expect(out.ok).toBe(false);
    expect(calls.some((c) => c.startsWith('deleteUser'))).toBe(false);
  });

  it('ignores tables that do not exist', async () => {
    const { client } = fakeClient({ tableErrors: { _bak_energy_20261125: { code: '42P01', message: 'relation does not exist' } } });
    const out = await deleteUserAccount(client, UID, 'kid@example.com');
    expect(out.ok).toBe(true);
  });

  it('never targets whole tables: every delete is filtered by this user', () => {
    for (const d of nonCascadingDeletes(UID, 'kid@example.com')) {
      expect(d.values.length).toBeGreaterThan(0);
      for (const v of d.values) expect([UID, 'kid@example.com']).toContain(v);
    }
  });
});

describe('cleanDeletionRequest', () => {
  it('needs a valid email', () => {
    expect(cleanDeletionRequest({ email: 'nope' }).ok).toBe(false);
  });
  it('normalises email and phone', () => {
    expect(cleanDeletionRequest({ email: ' Kid@Example.com ', phone: '+91 98765 43210', reason: ' bye ' })).toEqual({
      ok: true,
      email: 'kid@example.com',
      phone: '919876543210',
      reason: 'bye',
    });
  });
  it('rejects a bad phone', () => {
    expect(cleanDeletionRequest({ email: 'a@b.co', phone: '123' }).ok).toBe(false);
  });
});

describe('cleanAiReport', () => {
  it('accepts a valid report', () => {
    const r = cleanAiReport({ surface: 'tutor_chat', reason: 'mean_or_bullying', aiText: 'reply', userPrompt: 'q' });
    expect(r.ok).toBe(true);
  });
  it('rejects unknown reason / surface / empty text', () => {
    expect(cleanAiReport({ surface: 'tutor_chat', reason: 'spam', aiText: 'x' }).ok).toBe(false);
    expect(cleanAiReport({ surface: 'other', reason: 'other', aiText: 'x' }).ok).toBe(false);
    expect(cleanAiReport({ surface: 'tutor_chat', reason: 'other', aiText: '  ' }).ok).toBe(false);
  });
});
