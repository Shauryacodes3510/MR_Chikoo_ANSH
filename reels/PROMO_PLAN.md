# Chikoo official promo — "Mr. Chikoo has arrived"

Vertical 1080×1920, 30 fps, ~35 s. Built in Remotion (`src/promo/`, its own entry point `src/promo/index.ts`).

- Preview live: `npx remotion studio src/promo/index.ts`
- Render: `node scripts/render-promo.mjs` → `build/chikoo-promo.mp4` (`--stills` for review frames)
- Music + impact SFX: `node scripts/promo-music.mjs`
- Mascot cutouts: `node scripts/poses.mjs`

The leaderboard scene is rebuilt in code with made-up player names, so no real user's name appears in a public video.

## Mascot rule
Chikoo is never redrawn by hand. Every pose comes from a frame of the official animation
(`assets/ref/chikoo_ref.mp4`), cleaned up to a high-res cutout by `scripts/poses.mjs`
(`assets/promo/poses/*.png`). All motion (3D tilt, squash & stretch, flips, bounce) is applied to those cutouts,
so his face, colours, hoodie, headphones and backpack stay exactly the same.

## Storyboard
| # | Time | Scene | What happens |
|---|---|---|---|
| 1 | 0–2.5 s | Spark | Clean grid draws in, a 4-point star spins up and punches through the camera (white flash). |
| 2 | 2.5–8 s | Grand entry | Deep-blue stage, rotating sun rays, a portal ring opens. Chikoo rockets out of the portal in 3D (spin + speed lines), lands with squash, shockwave rings, confetti and camera shake. 3D extruded **MR. CHIKOO** letters slam down one by one. |
| 3 | 8–10 s | Wink | Wink pose + sparkle ping, "Your AI learning buddy". |
| 4 | 10–14 s | Learn | A phone flips in in 3D showing the real lesson map; check nodes and START NOW pop out of the screen in depth. Chikoo points. |
| 5 | 14–18 s | Earn | Streak flame, cookies, hearts and XP fly out of the stat bar; counters roll up; chest bursts. |
| 6 | 18–23 s | Compete | Purple wipe, podium blocks rise 2-1-3, crown drops on #1, rank card slides in. |
| 7 | 23–27 s | LEARN · PLAY · WIN | Fast Duolingo-style kinetic cuts with star transitions and pose swaps. |
| 8 | 27–35 s | Outro | Chikoo presents the phone, CHIKOO wordmark bounces in, "Download free on Google Play", mrchikoo.com. |

## Sound
Code-synthesised 128 BPM track (`scripts/promo-music.mjs`) with the drop on Chikoo's landing, plus the existing SFX kit
(whoosh, pop, boing, sparkle, ding, riser) cued to each hit.
