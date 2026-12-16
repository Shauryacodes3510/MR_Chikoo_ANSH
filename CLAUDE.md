# Instructions for Claude

## Paid APIs / image generation
- **Never call the Gemini API** (or any other paid API) with the keys in `.env`. That includes `reels/scripts/gen-jobs.mjs`, `gen-art.mjs`, `story-art.mjs` and any script that uses `GEMINI_API_KEY`. Do not run them, even if new art seems needed.
- Claude can't generate raster images itself. When new art is needed, either use or edit existing assets locally (crop, flip, cut-out, upscale with PIL), or ask the user to supply the art.
