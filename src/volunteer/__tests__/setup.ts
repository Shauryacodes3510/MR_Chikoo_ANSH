import fs from 'node:fs';
import { PGlite } from '@electric-sql/pglite';
import { FakeRazorpay, LocalDb, localApi } from '../local/localBackend';

const FILES = ['20261227_volunteers', '20261228_volunteer_details', '20261230_volunteer_capture', '20261231_volunteer_share_qr', '20270101_volunteer_safety', '20270102_volunteer_sharing', '20270103_volunteer_admin_cash']
  .map((f) => fs.readFileSync(new URL(`../../../supabase/migrations/${f}.sql`, import.meta.url), 'utf8'));
export const MIGRATION = FILES.join('\n');
export const ADMIN_CASH = FILES[6];

let shared: LocalDb | null = null;

/** Starting Postgres takes seconds, so each test file starts one (call in beforeAll) and every test empties it. */
export async function bootDb() {
  shared = new LocalDb(new PGlite());
  await shared.migrate(MIGRATION);
}

/** Empties every table and runs the migration again, which also proves it can be run more than once. */
async function emptyDb(db: LocalDb) {
  const tables = await db.pg.query<any>(`SELECT string_agg(tablename, ', ') AS t FROM pg_tables WHERE tablename LIKE 'volunteer\\_%'`);
  await db.pg.exec(`TRUNCATE auth.users, ${tables.rows[0].t} RESTART IDENTITY CASCADE;
    ALTER SEQUENCE volunteer_code_seq RESTART; ALTER SEQUENCE volunteer_donation_seq RESTART;`);
  await db.pg.exec(MIGRATION);
}

/** Empty database with one admin (Ansh) and volunteers Akshat, Rahul. */
export async function world(env: Record<string, string> = {}) {
  const db = shared!;
  await emptyDb(db);
  const razorpay = new FakeRazorpay();
  const api = localApi(db, razorpay, env);
  const admin = await db.addLogin('admin@test.local');
  await db.rpc('service_role', null, 'volunteer_srv_make_admin', { p_email: 'admin@test.local', p_name: 'Ansh' });
  const added = await api.call(admin, '/admin/volunteers', { people: [
    { name: 'Akshat Kumar', email: 'akshat@test.local', phone: '98765 43210' }, { name: 'Rahul', email: 'rahul@test.local' },
  ] });
  if (!added.body.results?.every((r: any) => r.ok)) throw new Error(JSON.stringify(added));
  const idOf = async (email: string) => (await db.pg.query<any>('SELECT auth_user_id AS a, id FROM volunteer_profiles WHERE email = $1', [email])).rows[0];
  const akshat = await idOf('akshat@test.local');
  const rahul = await idOf('rahul@test.local');

  const rpc = (user: string, name: string, args: Record<string, unknown> = {}) => db.rpc('authenticated', user, name, args);
  const start = (user: string, body: Record<string, unknown>) => api.call(user, '/sessions', { client_key: crypto.randomUUID(), ...body });
  const qrOf = async (session: string): Promise<string> => (await db.pg.query<any>(
    'SELECT q.razorpay_qr_id AS id FROM volunteer_qr_codes q JOIN volunteer_donation_sessions s ON s.qr_code_id = q.id WHERE s.id = $1', [session])).rows[0].id;
  const home = (user: string) => rpc(user, 'volunteer_dashboard');
  const one = async (sql: string, params: unknown[] = []) => (await db.pg.query<any>(sql, params as any[])).rows[0];
  return { db, razorpay, api, admin, akshat: akshat.a as string, rahul: rahul.a as string, akshatId: akshat.id as string, rahulId: rahul.id as string, rpc, start, qrOf, home, one };
}
