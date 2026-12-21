/**
 * World 2 (Build Your Own Robot) Unit 1: blue map background + blue header card + space chest.
 * Usage: npx tsx scripts/set-world2-unit1-blue.ts
 */
import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
const c = createClient((process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL)!, (process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY)!, { auth: { persistSession: false } });
async function main() {
  for (const id of ['w4_u1_face', 'w4_u2_brain']) {
    const { data, error } = await c.from('modules').select('metadata').eq('id', id).single();
    if (error) throw error;
    const metadata = { ...(data!.metadata || {}), background_image: '/unit_bgs/world2_robot_blue.webp', header_world: 'sky', chest_theme: 'space' };
    const r = await c.from('modules').update({ metadata, updated_at: new Date().toISOString() }).eq('id', id);
    if (r.error) throw r.error;
    console.log(id, JSON.stringify(metadata));
  }
}
main();
