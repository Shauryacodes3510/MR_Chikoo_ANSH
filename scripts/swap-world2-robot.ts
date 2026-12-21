/**
 * Make "Build Your Own Robot" the student-facing World 2 and keep the old World 2 (Understand Modern AI) aside.
 * The app hard-codes World 2's row id (WORLD_2_UUID), so rows keep their ids and numbers; only the units and
 * title/description move between the two world rows:
 *   e58dae0a… (World 2, active) <- robot units + robot title
 *   4e0af2a7… (World 4, draft = admins only) <- old World 2 units + old title
 * Also marks Unit 2 (w4_u2_brain) as coming soon. Backs everything up to supabase/backups/ first.
 * Usage: npx tsx scripts/swap-world2-robot.ts [--dry-run]
 */
import 'dotenv/config';
import fs from 'node:fs';
import { createClient } from '@supabase/supabase-js';
const W2 = 'e58dae0a-90e2-4e57-be26-234593fc00be', ROBOT = '4e0af2a7-dd7d-4b3f-b91d-ece4105a0790';
const c = createClient((process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)!, (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY)!, { auth: { persistSession: false } });
async function main() {
  const dry = process.argv.includes('--dry-run');
  const { data: worlds, error: we } = await c.from('worlds').select('*').in('id', [W2, ROBOT]);
  if (we) throw we;
  const { data: mods, error: me } = await c.from('modules').select('*').in('world_id', [W2, ROBOT]);
  if (me) throw me;
  const w2 = worlds!.find((w) => w.id === W2)!, robot = worlds!.find((w) => w.id === ROBOT)!;
  if (w2.title === 'Build Your Own Robot') { console.log('Already swapped, nothing to do.'); return; }
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  fs.writeFileSync(`supabase/backups/worlds_w2_robot_before_swap_${stamp}.json`, JSON.stringify({ worlds, modules: mods }, null, 2));
  const oldW2Mods = mods!.filter((m) => m.world_id === W2).map((m) => m.id);
  const robotMods = mods!.filter((m) => m.world_id === ROBOT).map((m) => m.id);
  console.log('old W2 units -> robot row:', oldW2Mods.length, '| robot units -> W2 row:', robotMods.length);
  if (dry) return;
  const now = new Date().toISOString();
  let r = await c.from('modules').update({ world_id: ROBOT, updated_at: now }).in('id', oldW2Mods); if (r.error) throw r.error;
  r = await c.from('modules').update({ world_id: W2, updated_at: now }).in('id', robotMods); if (r.error) throw r.error;
  r = await c.from('worlds').update({ title: robot.title, description: robot.description, updated_at: now }).eq('id', W2); if (r.error) throw r.error;
  r = await c.from('worlds').update({ title: `${w2.title} (old World 2)`, description: w2.description, status: 'draft', updated_at: now }).eq('id', ROBOT); if (r.error) throw r.error;
  const brain = mods!.find((m) => m.id === 'w4_u2_brain')!;
  r = await c.from('modules').update({ metadata: { ...(brain.metadata || {}), comingSoon: true }, updated_at: now }).eq('id', 'w4_u2_brain'); if (r.error) throw r.error;
  console.log('Swapped. Backup in supabase/backups/.');
}
main();
