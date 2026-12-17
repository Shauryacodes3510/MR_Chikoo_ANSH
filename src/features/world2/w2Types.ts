/**
 * Config shapes for World 2 screen types. A screen's JSON carries one of these under the
 * key named in brackets, e.g. { "type": "w2_code_fix", "question": "...", "codeFix": {...} }.
 *
 * Every World 2 screen component has the same props:
 *   ({ config, isChecked, onSelect }: { config?: X; isChecked: boolean; onSelect: (ok: boolean) => void })
 * and calls onSelect ONCE when the kid finishes (true = passed, false = failed).
 */
import type { W2Choice, W2Color, W2Topic, W2Vibe } from './pageKit';
import type { LiveBase, LiveLine } from './liveCode';

/* ---------- Lesson 1.2 · Hack the Code ---------- */

/** [codeFix] w2_code_fix: one line is broken (shown red). Pick the right fix -> it turns green and the page works. */
export interface W2CodeFixConfig {
  levelTag?: string;
  /** What the page SHOULD do, e.g. "Chikoo's eyes should be white". */
  goal: string;
  base: LiveBase;
  lines: LiveLine[];
  /** Index in `lines` of the broken line. */
  fixLine: number;
  /** Candidate full replacements for the broken line (shown as buttons). Includes `correct`. */
  options: string[];
  correct: string;
  /** Shown after the first wrong pick. */
  hint?: string;
  /** Shown from the start under the goal, e.g. "Look at how 'white' is spelled". */
  clue?: string;
  /** Part of the broken line to mark as the mistake (yellow wavy underline). */
  badWord?: string;
  /** Wrong picks allowed before failing. Default 1 (second wrong pick = fail). */
  maxMisses?: number;
  /**
   * Typing mode: the kid taps the red `badWord` and types its replacement instead of picking
   * a line. Accepted answers (case and a trailing `;` / `()` are ignored); the first is canonical.
   */
  answers?: string[];
}

/** [liveEdit] w2_live_edit: some values in the code are tappable; changing them updates the page live. */
export interface W2LiveEditConfig {
  levelTag?: string;
  goalText?: string;
  base: LiveBase;
  lines: LiveLine[];
  edits: {
    /** Index in `lines`. */
    line: number;
    /** The exact text in that line that the kid can change (its first occurrence). */
    token: string;
    /** Short label, e.g. "colour". */
    label: string;
    /** Values to choose from (the starting `token` value should be one of them). */
    choices?: string[];
    /** Typing mode: the kid types the new value instead of picking one. */
    input?: 'color' | 'size' | 'number' | 'text';
    /** For input 'number' / 'size': allowed range. */
    min?: number;
    max?: number;
  }[];
  /**
   * Optional challenge goals. If present, a "Run" button checks them: each edited line must
   * contain one of `anyOf`, or an edit's number must be >= `min` and/or <= `max`
   * (e.g. `{ edit: 0, max: 200 }` = "make the card 200px or smaller").
   * Without goals the screen passes once every edit has been changed once.
   */
  goals?: { line?: number; anyOf?: string[]; edit?: number; min?: number; max?: number }[];
  hint?: string;
  /** Failed runs allowed before failing. Default 1. */
  maxMisses?: number;
}

/* ---------- Lesson 1.3 · Prompt Like a Pro ---------- */

export type PromptPartKey = 'goal' | 'audience' | 'style' | 'content' | 'rules';

/** [promptLadder] w2_prompt_ladder: build a prompt part by part; the page gets better with each good part. */
export interface W2PromptLadderConfig {
  levelTag?: string;
  topic: W2Topic;
  color?: W2Color;
  vibe?: W2Vibe;
  /** Usually all 5 parts in order Goal, Audience, Style, Content, Rules. */
  parts: {
    key: PromptPartKey;
    label: string;
    options: { text: string; good: boolean; why?: string }[];
  }[];
  /** Hard mode: options shuffled, no "why" hints. */
  hard?: boolean;
  /** Weak picks allowed before failing. Default: unlimited in normal mode, 2 in hard mode. */
  maxMisses?: number;
}

/** [promptFix] w2_prompt_fix: a prompt with weak (red) parts; replace each with a clear one. */
export interface W2PromptFixConfig {
  levelTag?: string;
  /** The page the fixed prompt builds (shown as the "after"). */
  page: W2Choice;
  segments: {
    key: PromptPartKey;
    text: string;
    weak?: boolean;
    /** For weak segments: replacements to choose from, including `correctFix`. */
    fixes?: string[];
    correctFix?: string;
    why?: string;
  }[];
  /** Wrong picks allowed. Default 1. */
  maxMisses?: number;
}

/* ---------- Lesson 1.4 · Design Studio ---------- */

export type LogoStyle = 'cartoon' | '3d' | 'pixel' | 'flat';

export interface LogoSubject {
  id: string;
  emoji: string;
  label: string;
}

/** [logoMaker] w2_logo_maker: subject + style + colour -> an image prompt -> a logo and a round avatar. */
export interface W2LogoMakerConfig {
  levelTag?: string;
  mode?: 'free' | 'match';
  /** Default subjects: otter 🦦, rocket 🚀, cricket 🏏, chai ☕. */
  subjects?: LogoSubject[];
  target?: { subject: string; style: LogoStyle; color: W2Color };
  /** match mode. Default 2. */
  maxTries?: number;
}

/** [spotProblems] w2_spot_problems: a bad app mockup; tap the problems on it. */
export interface W2SpotProblemsConfig {
  levelTag?: string;
  /** Body HTML + CSS of the mockup. Elements with data-problem="<id>" are the problems. */
  html: string;
  css: string;
  problems: { id: string; label: string; fix: string }[];
  /** Taps on non-problems allowed before failing. Default 3. */
  maxMisses?: number;
}

/* ---------- Lesson 1.5 · Mockup to Real ---------- */

export interface MockSpec {
  title: string;
  emoji: string;
  accent: W2Color;
  headerSize: 'small' | 'big';
  layout: 'list' | 'grid';
  buttonText: string;
  buttonShape: 'square' | 'round';
  dark: boolean;
}

/** [mockupMatch] w2_mockup_match: design (mockup) vs the built page, side by side. */
export interface W2MockupMatchConfig {
  levelTag?: string;
  /**
   * build: one "Build from design" tap; the page is built to match the design (always passes).
   * fix:   the page starts as `start`; tap fix-up prompts until it matches `target`.
   */
  mode?: 'build' | 'fix';
  target: MockSpec;
  start?: MockSpec;
  /** fix mode: prompts to tap. `change: null` = a vague prompt (the AI changes the wrong thing). */
  fixes?: { text: string; change: Partial<MockSpec> | null; why?: string }[];
  /** Vague/wrong prompts allowed before failing. Default 1. */
  maxMisses?: number;
  /** fix mode: use the kid's own mockup from Lesson 4 (falls back to target/start/fixes). */
  useMine?: boolean;
}
