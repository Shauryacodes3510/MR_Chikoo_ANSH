// Mr Chikoo Volunteers on the Express server: /api/volunteer/* and the /volunteers page (docs/VOLUNTEERS.md).
// The logic is in supabase/functions/_shared/volunteer/core.ts, shared with the Edge Function.
import path from 'node:path';
import type { Express, Request as ExpressRequest, Response as ExpressResponse } from 'express';
import { createVolunteerHandler } from './supabase/functions/_shared/volunteer/core';
import { supabaseDeps } from './supabase/functions/_shared/volunteer/supabaseDeps';

/** server.app.ts must leave this body as raw bytes: Razorpay signs exactly those. */
export const VOLUNTEER_WEBHOOK_PATH = '/api/volunteer/webhook';

export function registerVolunteerRoutes(app: Express, getSupabase: () => any) {
  // Without the service key the shared client falls back to the anon key, which cannot run these functions.
  const hasServiceKey = () => !!(process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY);
  const handle = createVolunteerHandler({
    ...supabaseDeps(() => (hasServiceKey() ? getSupabase() : null)),
    env: (name) => process.env[name],
  });

  app.use('/api/volunteer', async (req: ExpressRequest, res: ExpressResponse) => {
    const headers = new Headers();
    for (const name of ['authorization', 'x-razorpay-signature', 'x-razorpay-event-id', 'x-volunteer-cron']) {
      const value = req.headers[name];
      if (typeof value === 'string') headers.set(name, value);
    }
    const hasBody = req.method !== 'GET' && req.method !== 'HEAD';
    const body = Buffer.isBuffer(req.body) ? new Uint8Array(req.body) : JSON.stringify(req.body ?? {});
    const answer = await handle(new Request('http://volunteer.local', { method: req.method, headers, body: hasBody ? body : undefined }), req.path);
    res.status(answer.status).setHeader('Content-Type', 'application/json');
    res.setHeader('Cache-Control', 'no-store');
    res.send(await answer.text());
  });
}

/** Production only (Vite does this in development). Must run before express.static. */
export function serveVolunteerPage(app: Express, distPath: string) {
  app.get(/^\/volunteer\/?$/, (_req, res) => { res.redirect(302, '/volunteers'); });
  app.get(/^\/volunteers(\/[^.]*)?$/, (_req, res) => {
    res.setHeader('Cache-Control', 'no-cache');
    // Shifts, nearby volunteers and SOS need the phone's location. Every other page of the site keeps it off.
    const policy = String(res.getHeader('Permissions-Policy') ?? '');
    res.setHeader('Permissions-Policy', policy.includes('geolocation=()') ? policy.replace('geolocation=()', 'geolocation=(self)') : 'geolocation=(self)');
    res.sendFile(path.join(distPath, 'volunteer', 'index.html'));
  });
}
