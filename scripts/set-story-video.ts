/**
 * Attach (or remove) story videos on lesson screens in public.lessons.challenges.
 *
 * Reads a patch file like supabase/patches/lesson1_story_videos.json:
 *   { "lessonId": "les_806168",
 *     "screens": { "<screenId>": { "url": ..., "posterUrl": ..., ... } },
 *     "hideWhenStoryVideo": ["<screenId>"] }      // optional: screens the videos already cover
 *
 * Only adds/replaces the `storyVideo` field on the listed screens. contentScreen /
 * visualLessonScreen (image + audio) are not touched, so they stay as the fallback.
 * Saves the lesson's full challenges array before writing, to supabase/backups/.
 *
 * Usage:
 *   npx tsx scripts/set-story-video.ts supabase/patches/lesson1_story_videos.json [--dry-run]
 *   npx tsx scripts/set-story-video.ts <patch.json> --remove     (undo: drops storyVideo from those screens)
 *
 * Needs SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env. Keys are never printed.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

async function main() {
  const patchFile = process.argv[2];
  if (!patchFile || patchFile.startsWith('--')) {
    console.error('Usage: npx tsx scripts/set-story-video.ts <patch.json> [--dry-run] [--remove]');
    process.exit(1);
  }
  const dryRun = process.argv.includes('--dry-run');
  const remove = process.argv.includes('--remove');
  const patch = JSON.parse(fs.readFileSync(patchFile, 'utf-8'));
  const { lessonId, screens, hideWhenStoryVideo = [] } = patch as {
    lessonId: string;
    screens: Record<string, any>;
    hideWhenStoryVideo?: string[];
  };

  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
  const client = createClient(url, key, { auth: { persistSession: false } });

  const { data: row, error } = await client.from('lessons').select('id, title, challenges').eq('id', lessonId).single();
  if (error || !row) throw new Error(`Lesson ${lessonId} not found: ${error?.message}`);
  const challenges: any[] = Array.isArray(row.challenges) ? row.challenges : [];

  const missing = [...Object.keys(screens), ...hideWhenStoryVideo].filter((id) => !challenges.some((c) => c?.id === id));
  if (missing.length) throw new Error(`Screens not in ${lessonId}: ${missing.join(', ')}`);

  const updated = challenges.map((c) => {
    if (!c) return c;
    if (hideWhenStoryVideo.includes(c.id)) {
      const next = { ...c };
      if (remove) delete next.hideWhenStoryVideo;
      else next.hideWhenStoryVideo = true;
      console.log(`${remove ? 'unhide' : 'hide (when video plays)'} ${c.id} (${c.contentScreen?.heading || c.type})`);
      return next;
    }
    if (!(c.id in screens)) return c;
    const next = { ...c };
    if (remove) delete next.storyVideo;
    else next.storyVideo = screens[c.id];
    console.log(`${remove ? 'remove' : 'set'} storyVideo on ${c.id} (${c.contentScreen?.heading || c.type})`);
    return next;
  });

  if (dryRun) {
    console.log('Dry run: nothing written.');
    return;
  }

  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const backupDir = path.join('supabase', 'backups');
  fs.mkdirSync(backupDir, { recursive: true });
  const backupFile = path.join(backupDir, `${lessonId}_challenges_before_story_video_${stamp}.json`);
  fs.writeFileSync(backupFile, JSON.stringify({ id: row.id, title: row.title, challenges }, null, 2));
  console.log(`Backup saved: ${backupFile}`);

  const { error: upErr } = await client.from('lessons').update({ challenges: updated }).eq('id', lessonId);
  if (upErr) throw new Error(`Update failed: ${upErr.message}`);
  console.log(`Updated ${lessonId}.`);
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
