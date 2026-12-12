import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  buildInviteLink,
  extractInviteErrorCode,
  friendlyInviteError,
  httpStatusForInviteError,
  invitePlaceName,
  roleLabel,
  roleWithArticle,
} from '../../features/invite/inviteText';
import {
  clearPendingInviteToken,
  inviteTokenFromPath,
  readPendingInviteToken,
  savePendingInviteToken,
} from '../../features/invite/pendingInvite';
import { normalizeClassCode } from '../../features/invite/JoinClassByCode';
import { buildInviteEmail, parseCreateInvitationBody, sendInviteEmail } from '../../../server_invitations';

const UUID = '3f2b8a3e-1c4d-4e5f-9a6b-7c8d9e0f1a2b';

describe('buildInviteLink', () => {
  it('uses the default base when none is set', () => {
    expect(buildInviteLink(undefined, 'abc123')).toBe('https://learn.mrchikoo.com/invite/abc123');
    expect(buildInviteLink('  ', 'abc123')).toBe('https://learn.mrchikoo.com/invite/abc123');
  });
  it('drops trailing slashes from APP_BASE_URL', () => {
    expect(buildInviteLink('http://localhost:3000///', 'ff00')).toBe('http://localhost:3000/invite/ff00');
  });
});

describe('error codes', () => {
  it('reads the RPC code from error.message', () => {
    expect(extractInviteErrorCode({ message: 'email_mismatch', code: '42501' })).toBe('email_mismatch');
    expect(extractInviteErrorCode({ message: 'ERROR: invitation_expired' })).toBe('invitation_expired');
    expect(extractInviteErrorCode(new TypeError('Failed to fetch'))).toBe('network_error');
    expect(extractInviteErrorCode({ message: 'Something odd happened' })).toBe('unknown_error');
    expect(extractInviteErrorCode(null)).toBe('unknown_error');
  });
  it('maps codes to friendly English', () => {
    expect(friendlyInviteError('invitation_expired')).toMatch(/expired/i);
    expect(friendlyInviteError('invalid_class_code')).toMatch(/class code/i);
    expect(friendlyInviteError('no_such_code')).toBe(friendlyInviteError('unknown_error'));
  });
  it('maps codes to HTTP status', () => {
    expect(httpStatusForInviteError('not_authenticated', '42501')).toBe(401);
    expect(httpStatusForInviteError('not_allowed', '42501')).toBe(403);
    expect(httpStatusForInviteError('email_required_for_admin_invites', '22023')).toBe(400);
    expect(httpStatusForInviteError('unknown_error')).toBe(500);
  });
});

describe('labels', () => {
  it('role labels and articles', () => {
    expect(roleLabel('school_admin')).toBe('Principal');
    expect(roleLabel('nope')).toBe('Member');
    expect(roleWithArticle('teacher')).toBe('a Teacher');
    expect(roleWithArticle('org_admin')).toBe('an Organization Admin');
  });
  it('place name prefers class + school', () => {
    expect(invitePlaceName({ class_name: 'Grade 6 - A', school_name: 'Sunrise School' })).toBe('Grade 6 - A, Sunrise School');
    expect(invitePlaceName({ organization_name: 'Govt of X' })).toBe('Govt of X');
    expect(invitePlaceName(null)).toBe('');
  });
});

describe('pending invite token (sessionStorage)', () => {
  beforeEach(() => {
    const store = new Map<string, string>();
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
      removeItem: (k: string) => void store.delete(k),
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it('saves, reads and clears', () => {
    savePendingInviteToken('tok1');
    expect(readPendingInviteToken()).toBe('tok1');
    clearPendingInviteToken();
    expect(readPendingInviteToken()).toBeNull();
  });
  it('expires after 30 minutes', () => {
    savePendingInviteToken('tok2');
    expect(readPendingInviteToken(Date.now() + 31 * 60 * 1000)).toBeNull();
  });
  it('parses /invite/:token paths', () => {
    expect(inviteTokenFromPath('/invite/abc')).toBe('abc');
    expect(inviteTokenFromPath('/invite/abc/')).toBe('abc');
    expect(inviteTokenFromPath('/invite/')).toBeNull();
    expect(inviteTokenFromPath('/app')).toBeNull();
  });
});

describe('class code input', () => {
  it('uppercases, strips and limits to 6', () => {
    expect(normalizeClassCode('k7p-4qx99')).toBe('K7P4QX');
  });
});

describe('server: request body', () => {
  it('accepts a valid email invite', () => {
    const r = parseCreateInvitationBody({ role: 'teacher', schoolId: UUID, email: ' Teacher@School.IN ' });
    expect(r).toEqual({
      role: 'teacher', organizationId: null, schoolId: UUID, classId: null,
      email: 'teacher@school.in', maxUses: null, expiresInDays: null, note: null,
    });
  });
  it('rejects bad input', () => {
    expect(parseCreateInvitationBody({ role: 'boss' })).toEqual({ error: 'invalid_role' });
    expect(parseCreateInvitationBody({ role: 'teacher', schoolId: 'x' })).toEqual({ error: 'invalid_request' });
    expect(parseCreateInvitationBody({ role: 'teacher', schoolId: UUID, email: 'nope' })).toEqual({ error: 'invalid_email' });
    expect(parseCreateInvitationBody({ role: 'student', classId: UUID, maxUses: 0 })).toEqual({ error: 'invalid_request' });
    expect(parseCreateInvitationBody(null)).toEqual({ error: 'invalid_role' });
  });
});

describe('server: email', () => {
  it('builds an escaped email with the link', () => {
    const mail = buildInviteEmail({
      inviterName: 'Asha <script>',
      role: 'school_admin',
      placeName: 'Sunrise School',
      link: 'https://learn.mrchikoo.com/invite/abc',
      expiresAt: '2026-12-18T00:00:00Z',
    });
    expect(mail.subject).toContain('Sunrise School');
    expect(mail.html).toContain('Asha &lt;script&gt;');
    expect(mail.html).not.toContain('<script>');
    expect(mail.html).toContain('https://learn.mrchikoo.com/invite/abc');
    expect(mail.html).toContain('Principal');
    expect(mail.text).toContain('as a Principal');
  });
  it('does not send (or call fetch) without RESEND_API_KEY', async () => {
    const prev = process.env.RESEND_API_KEY;
    delete process.env.RESEND_API_KEY;
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    try {
      expect(await sendInviteEmail('a@b.co', { subject: 's', html: 'h', text: 't' })).toBe(false);
      expect(fetchSpy).not.toHaveBeenCalled();
    } finally {
      vi.unstubAllGlobals();
      if (prev !== undefined) process.env.RESEND_API_KEY = prev;
    }
  });
  it('returns false when Resend rejects', async () => {
    const prev = process.env.RESEND_API_KEY;
    process.env.RESEND_API_KEY = 'test_key';
    vi.stubGlobal('fetch', vi.fn(async () => new Response('bad', { status: 422 })));
    const errSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(await sendInviteEmail('a@b.co', { subject: 's', html: 'h', text: 't' })).toBe(false);
    } finally {
      vi.unstubAllGlobals();
      errSpy.mockRestore();
      if (prev === undefined) delete process.env.RESEND_API_KEY; else process.env.RESEND_API_KEY = prev;
    }
  });
});
