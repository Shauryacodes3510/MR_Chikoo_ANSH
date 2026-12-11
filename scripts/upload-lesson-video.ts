/**
 * Upload a lesson story video (+ poster) to the public `lesson_videos` bucket.
 *
 * Path pattern (same idea as story_audio/{lessonId}/{screenId}/{lang}.mp3):
 *   lesson_videos/{lessonId}/{name}.mp4
 *   lesson_videos/{lessonId}/{name}.jpg
 *
 * Usage:
 *   npx tsx scripts/upload-lesson-video.ts --lesson les_806168 --name story_1 \
 *     --video reels/lessons/lesson1/mobile/story_1.mp4 \
 *     --poster reels/lessons/lesson1/mobile/story_1.jpg [--create-bucket] [--dry-run]
 *
 * Compress first (keeps the original untouched):
 *   ffmpeg -i in.mp4 -vf scale=720:1280 -c:v libx264 -preset slow -crf 26 -profile:v high \
 *     -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart out.mp4
 *
 * Needs SUPABASE_URL (or VITE_SUPABASE_URL) and SUPABASE_SERVICE_ROLE_KEY in .env. Keys are never printed.
 */
import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

export const LESSON_VIDEO_BUCKET = 'lesson_videos';

export function lessonVideoPaths(lessonId: string, name: string) {
  const safe = (s: string) => {
    if (!/^[A-Za-z0-9_-]+$/.test(s)) throw new Error(`Invalid path part: ${s}`);
    return s;
  };
  const base = `${safe(lessonId)}/${safe(name)}`;
  return { video: `${base}.mp4`, poster: `${base}.jpg` };
}

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
const flag = (name: string) => process.argv.includes(`--${name}`);

async function main() {
  const lessonId = arg('lesson');
  const name = arg('name');
  const videoFile = arg('video');
  const posterFile = arg('poster');
  if (!lessonId || !name || !videoFile) {
    console.error('Usage: --lesson <id> --name <story_1> --video <file.mp4> [--poster <file.jpg>] [--create-bucket] [--dry-run]');
    process.exit(1);
  }
  for (const f of [videoFile, posterFile].filter(Boolean) as string[]) {
    if (!fs.existsSync(f)) throw new Error(`File not found: ${f}`);
  }

  const paths = lessonVideoPaths(lessonId, name);
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set in .env');
  const client = createClient(url, key, { auth: { persistSession: false } });

  const uploads: Array<{ file: string; dest: string; contentType: string }> = [
    { file: videoFile, dest: paths.video, contentType: 'video/mp4' },
  ];
  if (posterFile) uploads.push({ file: posterFile, dest: paths.poster, contentType: 'image/jpeg' });

  console.log(`Bucket: ${LESSON_VIDEO_BUCKET}`);
  for (const u of uploads) {
    const kb = Math.round(fs.statSync(u.file).size / 1024);
    console.log(`  ${path.normalize(u.file)} (${kb} KB) -> ${u.dest}`);
  }
  if (flag('dry-run')) {
    console.log('Dry run: nothing uploaded.');
    return;
  }

  if (flag('create-bucket')) {
    const { data: existing } = await client.storage.getBucket(LESSON_VIDEO_BUCKET);
    if (!existing) {
      const { error } = await client.storage.createBucket(LESSON_VIDEO_BUCKET, {
        public: true,
        fileSizeLimit: '50MB',
        allowedMimeTypes: ['video/mp4', 'image/jpeg', 'image/webp'],
      });
      if (error) throw new Error(`createBucket: ${error.message}`);
      console.log(`Created public bucket ${LESSON_VIDEO_BUCKET}`);
    } else {
      console.log(`Bucket ${LESSON_VIDEO_BUCKET} already exists`);
    }
  }

  for (const u of uploads) {
    const { error } = await client.storage
      .from(LESSON_VIDEO_BUCKET)
      .upload(u.dest, fs.readFileSync(u.file), { contentType: u.contentType, upsert: true, cacheControl: '86400' });
    if (error) throw new Error(`upload ${u.dest}: ${error.message}`);
    const { data } = client.storage.from(LESSON_VIDEO_BUCKET).getPublicUrl(u.dest);
    console.log(`Uploaded: ${data.publicUrl}`);
  }
}

main().catch((err) => {
  console.error(err?.message || err);
  process.exit(1);
});
