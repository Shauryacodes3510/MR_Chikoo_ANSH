# AI Copilot Auto Audio & Translation Pipeline (Phase C3)

Approved languages (Decision D-F): **Marathi** (`marathi` / `mr`) and **Hinglish** (`hinglish` / `hi`), in addition to **English** (`english` / `en`).

## Verified Audio & Translation Data Shape

1. `audioNarrations` on each screen stores keys for `english`/`en`, `hinglish`/`hi`, and `marathi`/`mr`, each with `{ text, url, hash, status, voiceId, ttsModel, errorMessage, updatedAt }`.
2. `explanation` can be a string or an object (`{ text, audioUrl, english, hinglish, marathi }`), with top-level mirror fields `explanation_marathi`, `explanation_marathi_speech_script`, `explanation_speech_script`, `explanation_audio_url`, `explanation_marathi_audio_url`.
3. `POST /api/admin/generate-screen-narration` (in `server.app.ts`) requires `isAdmin(req)` and accepts `{ lessonId, screenId, screenData, targetLanguage, approvedTexts }`, returning `{ success: true, screenId, lessonId, audioNarrations }`. Passing `approvedTexts` is mandatory so stale `audioNarrations.<lang>.text` is not reused.
4. `BulkNarrationQueue.tsx` previously posted to non-existent `/api/screen-audio/generate` and did not write `audioNarrations` back into curriculum lists.

## C3 Flow

1. Admin clicks **Apply** -> English edits save immediately via `onCommit` -> `saveCurriculumToStorage()` and `copilot_change_log` (never blocked or rolled back by translation/audio).
2. If spoken text changed (`staleAudioScreens > 0`), client calls `POST /api/copilot/finalize` with the changed `{ lessonId, screen }` entries.
3. Server (`src/lib/copilot/server/finalize.ts`) processes screens sequentially (concurrency = 1):
   - Translates English spoken text to Marathi and Hinglish via `LlmAdapter`, writing `autoTranslated: true` on the translated explanation fields without touching locked fields (`id`, `type`, URLs, hashes).
   - Generates audio for English, Marathi, and Hinglish using `approvedTexts`.
   - On failure for any screen, leaves `status: 'stale'` and returns `{ status: 'failed', error }` so the UI shows a **Retry** button.
4. Client merges updated `screen` (`audioNarrations` + translations) back into `fullModulesList` / `fullPracticeList` and saves once via `onCommit`.
