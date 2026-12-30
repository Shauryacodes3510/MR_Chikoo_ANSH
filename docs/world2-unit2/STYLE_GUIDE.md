# World 2 Unit 2: the look (read this before touching a screen)

The user's words about the first version: "every single screen is confusing, messy. Look at Unit 1, the space, how
beautiful and clean it is. Here it is all mess with lots of text." This guide wins over BUILD_GUIDE.md when they differ.

Model to copy: `brain/l01/` (level1, level2, level3) and its photo. Unit 1 is the standard.

## The rules

1. **One thing at a time.** A screen shows ONE step. When the learner finishes a step, it is replaced by the next one
   (`<Stage step="..." ask="...">`). Never add the next step, the result or a table underneath the old one.
2. **One big picture in the middle.** Each screen has one hero: a chat, a page, a big emoji (`Hero`), a shelf, a robot, a bar chart.
   Never two boxes that compete. No box inside a box.
3. **Few words.** Not counting Chikoo's bubble: about 20 words or fewer on screen at the start of a step, and never over 35 at any moment. Button and
   tile labels are 1 to 3 words. No sentence longer than 9 words. Documents the learner must really read are the only exception.
4. **At most 4 things to tap** (a Match may have 4 pairs), plus one footer button. If there are 3 decisions, ask them one after another.
5. **Lots of empty space.** Everything fits a 375 x 812 phone without scrolling, including the result and a clue. Gap between groups is `gap-5`.
6. **Chikoo's bubble says exactly what to do**, in kid words, under 13 words: "Tap the note that answers the bus question."
   Not "Show the proof." or "Give me a rule." Rewrite `q` in `lesson.ts` for every screen like this.
   Do not repeat it on the screen. A later step says its own instruction with `ask` (under 9 words).
7. **Pictures over text.** Choices are `Tiles` (big emoji + 1 to 3 words), not rows of sentences. Use `Choice` rows only when the choice is a sentence.
8. **Quiet extras.** At most one `Note` on a screen, no `Note` that only repeats the bubble. No extra `PracticeTag` when there is a
   `ChatBox` (it already has one); otherwise one small tag for pretend answers, consoles, keys or launches. No "0 of 3 done" counters. No footer hint unless the button would be a mystery.
9. **Win is one short line** (under 11 words). Clues are one short line each. `why` in lesson.ts (the Explain sheet) is where a longer reason goes, 2 short sentences.
10. **Easy words.** Explain a technical word by the picture. If a technical term is not needed for the task, move it to `why`.
11. Kit look only: `Tiles`, `ModelCards`, `ChatBox`, `Hero`, `Stage`, `Match`, `Order`, `Choice`, `Bars`, `Sheet`, `Btn`, `SourcePage`.
    Weights `font-extrabold` or `font-bold` (never `font-black`), text 14px or bigger (12px only for a tile's sub line). No thick coloured rings, no uppercase labels, no purple bars.
    Emoji must be old enough for Windows 10 and Android 9 (nothing newer than Unicode 12).

## Keep

- What each screen teaches, its pass rule, the engine, saved work (`patchBrain`), the clue ladder, no fail state, `done()` once.
- Replay: a finished screen that is replayed must be passable (see `usePassAgain` in l01/shared.tsx or `withReplay` in l07/parts.tsx).
- `isChecked` on mount shows a calm finished state.
- 44 px tap targets (write px: 1rem is only 12.5 px on small phones), labels, `aria-pressed`, `role="status"`, dark mode, reduced motion.
- You may cut or merge extra sub-steps the spec asked for when they make the screen heavy. Keep the main idea. List what you cut.
