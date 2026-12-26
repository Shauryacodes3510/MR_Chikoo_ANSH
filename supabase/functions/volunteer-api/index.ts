// Supabase Edge Function version of the volunteer payment backend.
// Deploy:  supabase functions deploy volunteer-api --no-verify-jwt
// (--no-verify-jwt: Razorpay's webhook has no Supabase token. Every other route checks the token itself.)
import { createClient } from 'npm:@supabase/supabase-js@2';
import { createVolunteerHandler } from '../_shared/volunteer/core.ts';
import { supabaseDeps } from '../_shared/volunteer/supabaseDeps.ts';

declare const Deno: { env: { get(name: string): string | undefined }; serve(fn: (req: Request) => Promise<Response>): void };

const client = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
  auth: { autoRefreshToken: false, persistSession: false },
});
const handle = createVolunteerHandler({ ...supabaseDeps(() => client), env: (name) => Deno.env.get(name) });

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, content-type, apikey, x-client-info',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
  const res = await handle(req, new URL(req.url).pathname.replace(/^.*?\/volunteer-api/, ''));
  for (const [k, v] of Object.entries(CORS)) res.headers.set(k, v);
  return res;
});
