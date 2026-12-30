# World 2 Unit 2: how to build a lesson

Spec: `docs/world2-unit2/SPEC_V2.md`. The rows are the screens, "Check and feedback" is the pass rule, and the
"Playable mission" text above each table is required and lives inside those same screens.

## Files

- `src/features/world2/brain/lNN/lesson.ts`: `export default defineLesson({ n, title, description, tryPrompt, screens: [{ q, why, level }] })`.
  `q` is the learner line (shown and typed out in Chikoo's bubble by LessonSession, so never repeat it in the screen).
  `why` is a short reason. `tryPrompt` is the spec's copyable prompt for that lesson (the common rules are added for you).
- `src/features/world2/brain/lNN/screens.tsx`: `export const SCREENS: BrainScreens = { 1: S1, 2: S2, ... }`.
  Split into more files in the same folder when it gets long.
- `src/features/world2/brain/lNN/*.test.ts`: logic tests (vitest, node, no DOM). Put logic worth testing in a plain `.ts` file.

The loader finds these by folder name. Nothing needs registering.

## Rules

- Read these first: `types.ts`, `kit.tsx`, `W2Brain.tsx`, `engine/*.ts`, `src/components/exercises/w2/w2Footer.tsx`.
- Use the engine for every count, search, reply, price and check. Results must be computed from what the learner did, never canned to look computed.
- Props: `{ id, isChecked, done }`. Call `done()` exactly when the success condition is met, never for just looking. There is no fail: use `useMisses` + `Clue` (clue, closer clue, worked example, retry).
- When `isChecked` is true on mount (Back or refresh), show the finished state without crashing. It may stay playable.
- Keep meaningful progress with `useDraft(id, ...)` or `useDraft(id + '#name', ...)`. Save what the lesson makes with `patchBrain({...})`.
  Never save a key, a chat draft from the key game, or typed personal text. Set state from handlers and effects, never while rendering.
- `LessonSession` shows the footer button. For a screen's single main action use `useW2FooterAction({ label, onPress, disabled, hint })`, and pass `null` when there is none. Smaller actions use `Btn`. After `done()` the footer becomes Continue by itself.
- Random draws never decide success. Take the rng as an argument in logic so tests can force common and rare draws.
- No network, no clipboard, no timers the learner must beat. Animations 200 to 450 ms through `useMs` (0 for reduced motion); timers through `useTimers`.
- Phone first: must fit 360 px wide with no sideways scroll. Tap targets at least 44 px. Real `<button>`s, labels, `aria-pressed`, `role="status"` for results. Never colour alone. Light and dark mode.
- Short simple English for ages 11 to 15. One decision per screen. Explain a technical word the first time. No long paragraphs, no em dashes. Chikoo is "he".
- Mark pretend consoles, answers, keys and launches with `PracticeTag`. Never call practice output live AI, a real key or a real deployment.
- L3 screens show no step hints before the first miss.
- Art: only `Chikoo` poses from the kit and emoji. No new images, no Gemini, no paid APIs.
- Stay in your own lesson folders. Do not edit `kit.tsx`, `engine/*` (except files you were told you own), `LessonSession.tsx`, other lessons, Unit 1 or git. If shared code has a bug or a gap, work around it locally and report it.

## Checks (keep them quick)

- Tests: `npx vitest run src/features/world2/brain/lNN`
- Types: make `tsconfig.lNN.tmp.json` in the repo root with
  `{ "extends": "./tsconfig.json", "include": ["src/features/world2/brain/lNN/**/*", "src/vite-env.d.ts"] }`, run `npx tsc --noEmit -p` on it, then delete it.
- Do not run the whole test suite, a full typecheck, a dev server or the browser: the lead does those once at the end.
