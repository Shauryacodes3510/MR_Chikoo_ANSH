# Instructions for Claude

## Paid APIs / image generation
- **Never call the Gemini API** (or any other paid API) with the keys in `.env`. That includes `reels/scripts/gen-jobs.mjs`, `gen-art.mjs`, `story-art.mjs` and any script that uses `GEMINI_API_KEY`. Do not run them, even if new art seems needed (except the two cases below).
- **Exceptions (standing permission from Ansh, 16 Dec 2026, no need to ask again):**
  - **Chikoo's voice:** Claude may run `reels/scripts/chikoo_voice.py` (Gemini TTS, voice Puck) to make voice lines for lesson videos.
  - **Chikoo mascot poses only:** Claude may run `reels/scripts/gen-art.mjs` for jobs that draw **only Chikoo poses** (canonical look: blue otter, red hoodie, black headphones with otter logo, brown backpack, on a chroma-green background for cutting out). Not for scenes, backgrounds or other art: those still need the user's OK or must reuse existing assets.
  - **Models:** voice = `gemini-3.1-flash-tts-preview` (Chikoo's real Hindi voice; the lite TTS sounded foreign and was rejected by Ansh). Images = cheapest `gemini-3.1-flash-lite-image` (never add the pro image model back). Keep runs small (Gemini hit its monthly spending cap on 17 Dec 2026). Never print the key. How-to: `docs/WORLD2_PLAN.md` section 7.
- Claude can't generate raster images itself. When new art is needed, either use or edit existing assets locally (crop, flip, cut-out, upscale with PIL), or ask the user to supply the art.
