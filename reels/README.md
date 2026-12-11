# Chikoo reels

Short vertical (1080×1920) explainer reels for lesson stories and concepts, built in code with Remotion.

## Pipeline

| Step | Command | What it does |
|---|---|---|
| Art | `node scripts/images.mjs [scene] [--force]` | Draws Chikoo scenes with Gemini image models from the reference frames. Prompts live in `src/scenes.json`. Output goes to `assets/scenes/*.jpg`. |
| Voice | `node scripts/voice.mjs [reel] [--force]` | Chikoo's voice: Gemini TTS, voice **Puck** (same as the app, see `DEFAULT_TTS_VOICE` in `server.app.ts`). Output goes to `audio/<reel>/<n>.wav` plus `timing.json`, which holds durations and per-frame loudness for lip-sync. |
| Captions | `node scripts/captions.mjs [reel]` | whisper.cpp word timings, matched back onto the script text. Output: `audio/<reel>/captions.json`. |
| SFX | `node scripts/sfx.mjs` | Synthesises the sound kit with ffmpeg (pop, ding, whoosh, thunder, rain, heartbeat…). Output: `sfx/*.wav`. |
| Preview | `npm run studio` | Remotion Studio, for live editing. |
| Render | `node scripts/render.mjs [reel] [--stills]` | Renders MP4s to `build/` using your installed Chrome. |

One-time setup: `npm install`, then `node scripts/setup-whisper.mjs`.

## Making a new reel

1. Add `src/reels/<id>.json`. Each scene is one of:
   - `image`: a scene image from `assets/scenes`, with a camera `move` (`zoomIn`, `zoomOut`, `pushFace`, `panUp`, `panDown`, `panLeft`) and `fx` (`rain`, `lightning`, `fireflies`, `sparkle`, `glow`, `scan`) plus an optional `tag` chip.
   - `talk`: lip-synced Chikoo in his room (sprites from `public/mascot`), with a `graphic` (`emoji`, `title`, `flow` or `chips`) and an optional `pose` (`wink`, `shock`…).
   - `end`: the CHIKOO logo card with `headline` and `cta`.
   - Every scene takes a `line` (what Chikoo says), an optional `direction` (how he says it) and `sfx` cues (`at` = seconds after the voice starts).
2. If it needs new art, add the scene prompt to `src/scenes.json` and run `images.mjs`.
3. Run `voice.mjs <id>`, then `captions.mjs <id>`.
4. Register it in `src/Root.tsx`, then run `render.mjs <id>`.

Check the `heard "…"` lines that `captions.mjs` prints. If the TTS ever reads a `direction` aloud, Whisper will show it there. Remove that direction, delete the wav and re-run `voice.mjs`.

## Notes
- The Gemini key has no Veo (video) access, so motion comes from Remotion: camera moves, particles, lip-sync and kinetic text.
- `@google/genai` is pinned to 2.32.0 (same as the app). 3.x rejected the TTS `speechConfig`.
- Whisper uses `base.en`. `medium.en` could not allocate enough RAM on this machine.
- `public/` holds junctions to `audio/`, `sfx/` and `assets/`, so Remotion's `staticFile()` can reach them.
