# World 2 fix: handoff brief for a new session

Paste this into a new chat. Full findings: `docs/WORLD2_CONTENT_AUDIT.md` (summary + every finding per screen in the appendix).

## Task
Fix World 2 "Understand Modern AI" (4 units, 36 lessons, 415 screens, 214 questions) using the audit. Work on local JSON first, then write to the DB only after the user says yes.

## Where things are
- Live data (pulled 10 Dec 2026, with ids): `world2-audit/unit1.json` … `unit4.json`. Untouched original: `world2-audit/BACKUP_world2_original.json` (never edit).
- Readable dump per unit: `world2-audit/dump_unitN.txt` (`[U.L sN]` = unit.lesson, screen N). Script checks: `world2-audit/auto_checks.txt`.
- Per-unit reviews: `world2-audit/review_unitN.md`.
- Supabase project `aibo_web` (id `wopyfbcvkingofvooett`). Tables: `worlds`, `modules`, `lessons(id, module_id, title, description, difficulty, xp_reward, order_index, challenges jsonb)`, `lesson_screen_audio`. `.env` has `VITE_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (never print them).
- World 1 was fixed the same way: see `world1-fix/RULES.md` (screen formats, c16 convention, quality bar) and the scripts approach in `world1-fix/`.

## Hard rules
- Never change a lesson id, screen id or module id. Never delete a lesson. New screens get new unique ids.
- `module.description` is metadata (`<difficulty>|lessons:<ids>`) parsed by `src/lib/content.ts`: never change it.
- Don't use the admin JSON import (it creates new ids and breaks student progress). Write lessons back by id with a PATCH, and first check the live row still equals the backup (skip if someone edited it in the admin panel).
- c16 convention: options `{id, text, isCorrect}`; the student crosses out `isCorrect:false`; question starts with "Cross out …".
- Kid-friendly (10–15), Indian English fine; Jadoo = she, Minkuu, Chikoo = he.

## Fix list, in order
1. **Answer always option 1** (85/85 MCQ + all fill-blanks; World 1 also 121/157). Best fix: shuffle options once per screen in the app (`src/components/exercises/TapRightAnswer.tsx` renders in stored order; there's already a normalizer in `src/lib/challengeShape.ts` used by `LessonSession.tsx`). Grading compares the text, so shuffling is safe. Add a test.
2. **~12 ungradable screens** (data shape ≠ renderer, read from `LessonSession.tsx`, not yet run in the app): c5 bucket sort (8: items are strings, grader needs `{id, correct_bucket}`), c10 swipe (3: has `cards`, renderer needs `correctAnswer`), c15 diagram (1: has `draggableParts/diagramUrl`, renderer needs `steps/options/correctAnswer`). Test one of each in the app, then fix data or normalize in `challengeShape.ts`.
3. **Explanations**: 136 of 214 questions have none (2.4, 2.5, 2.7, 2.8, 2.9 have zero). Write one per question (1–3 sentences, why the answer is right). Fix 1.7 s5 (wrong-answer roast shown on right answers; Marathi version uses a swearing example).
4. **Teach before testing**: prediction (1.2 vs 1.3), model/data/label/accuracy (Unit 1), context (3.3 s2), semantic (3.7), embedding/vector in Unit 4 (4.4–4.5), 3.8 s5 step order.
5. **Wrong/ambiguous items**: 1.2 s6 garbled + "adjust" unexplained; 4.8 s10 two valid word orders; 4.3 s9 retrieval step in "preparation"; 3.6 s6 vector vs embedding matcher; 1.5 s11 swipe labels; 6 sentence builders whose chips don't join to the target sentence; the per-unit top-10 lists in the audit.
6. **Distractors and repetition**: replace joke options (keyboard, wallpaper, pixels, recipe) with real misconceptions; make the correct option not the longest; drop questions that repeat the same fact 3–4 times; mix true/false answers.
7. **Story and naming**: give units real names/descriptions (separate from the metadata field), keep Chikoo through each lesson, link to World 1's ending (Signal 07 / World 2 teaser), add a story to Unit 4.
8. **Later**: audio (none exists for World 2) and media (5 of 200 story screens have any).

## Done means
Validator 0 errors on all 4 units, ids unchanged vs backup, a changelog per unit, and the user approves before the DB write.
