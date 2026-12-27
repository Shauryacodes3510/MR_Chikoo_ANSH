import { createClient } from '@supabase/supabase-js';
import { forgetNativeGoogleAccount, hasNativeGoogleSignIn, requestNativeGoogleSignIn } from '../../lib/nativeGoogleSignIn';
import { leaveDevice } from '../safety/device';
import { AppError, KNOWN_CODES, type Backend } from './types';

const url = (process.env.VITE_SUPABASE_URL as string) || '';
const anonKey = (process.env.VITE_SUPABASE_ANON_KEY as string) || '';
/** Same server by default. Set VITE_VOLUNTEER_API_URL to use the Supabase Edge Function instead. */
const API = (import.meta.env.VITE_VOLUNTEER_API_URL || '/api/volunteer').replace(/\/+$/, '');

export function liveBackend(): Backend {
  if (!url || !anonKey) throw new AppError('unknown');
  // Its own storage key: signing in here never touches a student's Mr Chikoo login on the same phone.
  const sb = createClient(url, anonKey, {
    auth: { storageKey: 'chikoo-volunteer-auth', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  // The recovery event can fire before the app has mounted.
  let recovery = /[#&]type=recovery/.test(window.location.hash);

  const fail = (code: string): never => { throw new AppError(code); };
  const network = (err: any) => !navigator.onLine || err?.status === 0 || /fetch|network|load failed/i.test(err?.message || '');

  return {
    async rpc(name, args = {}) {
      const { data, error } = await sb.rpc(name, args);
      if (!error) return data;
      if (KNOWN_CODES.has(error.message)) throw new AppError(error.message);
      if (network(error)) throw new AppError('offline');
      if (error.code === 'PGRST301' || error.code === 'PGRST303') throw new AppError('signed_out');
      console.error('[Volunteer]', name, error.code, error.message);
      throw new AppError('unknown');
    },

    async api(path, body = {}) {
      const { data } = await sb.auth.getSession();
      if (!data.session) throw new AppError('signed_out');
      let res: Response;
      try {
        res = await fetch(`${API}${path}`, {
          method: 'POST',
          cache: 'no-store',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${data.session.access_token}`, apikey: anonKey },
          body: JSON.stringify(body),
        });
      } catch {
        throw new AppError('offline');
      }
      const out = await res.json().catch(() => null);
      if (!res.ok || !out) throw new AppError(out?.error || 'unknown');
      return out;
    },

    subscribe(cb) {
      const channel = sb.channel('volunteers')
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'volunteer_campaign_totals' },
          (p) => cb({ type: 'totals', raised_paise: Number((p.new as any).raised_paise) }))
        .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'volunteer_donation_sessions' }, () => cb({ type: 'session' }))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'volunteer_notifications' }, () => cb({ type: 'notification' }))
        .subscribe((status) => { if (status === 'SUBSCRIBED') cb({ type: 'connected' }); });
      // Its own channel, so a problem here can never stop the donation updates.
      const alerts = sb.channel('volunteer-sos')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'volunteer_emergency_alerts' }, () => cb({ type: 'sos' }))
        .subscribe((status) => { if (status === 'SUBSCRIBED') cb({ type: 'sos' }); });
      return () => { void sb.removeChannel(channel); void sb.removeChannel(alerts); };
    },
    subscribeLocations(cb) {
      const channel = sb.channel('volunteer-positions')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'volunteer_locations' }, cb).subscribe();
      return () => { void sb.removeChannel(channel); };
    },

    auth: {
      async signedIn() { return !!(await sb.auth.getSession()).data.session; },
      async signIn(email, password) {
        const { error } = await sb.auth.signInWithPassword({ email: email.trim(), password });
        if (!error) return;
        fail(network(error) ? 'offline' : error.status === 429 ? 'too_many' : error.status === 400 ? 'bad_login' : 'unknown');
      },
      async google() {
        // Google blocks its login page inside apps.
        if (hasNativeGoogleSignIn()) {
          const picked = await requestNativeGoogleSignIn();
          if (picked.status === 'cancelled') return false;
          if (picked.status !== 'success') return fail(picked.reason === 'no_account' ? 'no_google_account' : 'google_failed');
          const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token: picked.idToken, nonce: picked.nonce });
          if (error) fail(network(error) ? 'offline' : 'google_failed');
          return;
        }
        const { error } = await sb.auth.signInWithOAuth({
          provider: 'google',
          options: { redirectTo: `${window.location.origin}/volunteers`, queryParams: { prompt: 'select_account' } },
        });
        if (error) fail(network(error) ? 'offline' : 'google_failed');
      },
      async signOut() { await leaveDevice(async (p_endpoint) => sb.rpc('volunteer_sign_out', { p_endpoint })); await sb.auth.signOut({ scope: 'local' }); forgetNativeGoogleAccount(); },
      async sendReset(email) {
        const { error } = await sb.auth.resetPasswordForEmail(email.trim(), { redirectTo: `${window.location.origin}/volunteers/new-password` });
        if (error) fail(network(error) ? 'offline' : error.status === 429 ? 'too_many' : 'unknown');
      },
      async setPassword(password) {
        const { error } = await sb.auth.updateUser({ password });
        if (error) fail(network(error) ? 'offline' : error.name === 'AuthSessionMissingError' ? 'link_expired' : error.code === 'weak_password' ? 'weak_password' : 'unknown');
        recovery = false;
      },
      onChange(cb) {
        if (recovery) queueMicrotask(() => cb('recovery'));
        const { data } = sb.auth.onAuthStateChange((event) => {
          if (event === 'PASSWORD_RECOVERY') { recovery = true; cb('recovery'); }
          else if (event === 'SIGNED_OUT') cb('out');
          else if (event === 'SIGNED_IN' && !recovery) cb('in');
        });
        return () => data.subscription.unsubscribe();
      },
    },
  };
}
