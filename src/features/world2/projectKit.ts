/**
 * World 2 Lesson 1.8 "Ship It!": the kid's own published project.
 *
 * Shared by the CLIENT (live phone preview in W2ProjectMaker / W2Publish) and the SERVER
 * (server_w2.ts renders the real page at /p/:slug). Pure TS: no React, no DOM, no browser APIs.
 *
 * One engine: the template = HTML + JS, the theme/font = CSS, the kid's content = JSON.
 * Every kid string is escaped (HTML) or embedded as safe JSON and written with textContent.
 */

export type W2Template = 'quiz' | 'fan' | 'card' | 'tap' | 'me' | 'home';

export interface W2Maker { name: string; age: string; hobby: string; dream: string }

export interface W2QuizQ { q: string; a: string; w: string }

/** Per-template content (what the kid fills in). */
export interface W2QuizContent { topic: string; questions: W2QuizQ[] }
export interface W2FanContent { who: string; facts: string[] }
export interface W2CardContent { to: string; message: string }
export interface W2TapContent { hero: string; seconds: number; target: number }
export interface W2MeContent { loves: string[] }

/** Lesson 1.10 boss "Chikoo's Home": a multi-section page about Chikoo + 1 interactive feature. */
export type W2HomePurpose = 'fan' | 'study' | 'game' | 'diary';
export type W2HomeSection = 'about' | 'favs' | 'facts' | 'quiz' | 'tap' | 'emojis' | 'hi';
export type W2HomeFeature = 'pet' | 'mood' | 'dance' | 'joke';
export interface W2HomeContent {
  purpose: W2HomePurpose | '';
  /** Exactly 3 when ready (kid's order = tab order). */
  sections: W2HomeSection[];
  tagline: string;
  feature: W2HomeFeature | '';
  about: string;
  favs: string[];
  facts: string[];
  quiz: W2QuizQ;
  emojis: string[];
}

export interface W2ProjectData {
  template: W2Template;
  title: string;
  /** Theme id from THEMES. */
  theme: string;
  /** Optional typed colour (like Lesson 1.2): overrides the theme's accent. */
  customColor?: string;
  /** Font id from FONTS. */
  font: string;
  sticker: string;
  content: Record<string, any>;
  maker: W2Maker;
}

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

/** `bossOnly` templates are built in their own lesson (1.10) and are hidden from the 1.8 picker. */
export const TEMPLATES: { id: W2Template; emoji: string; label: string; blurb: string; sticker: string; bossOnly?: boolean }[] = [
  { id: 'quiz', emoji: '🧠', label: 'Quiz App', blurb: 'Up to 5 questions. Your 1.6 question comes first!', sticker: '🧠' },
  { id: 'fan', emoji: '🐶', label: 'Fan / Pet Page', blurb: 'Your pet, hero or sport + 3 fun facts + a ❤️ button', sticker: '🐶' },
  { id: 'card', emoji: '🎂', label: 'Greeting Card', blurb: 'A message for someone. Tap → confetti!', sticker: '🎂' },
  { id: 'tap', emoji: '🎮', label: 'Tap Game', blurb: 'Pick a hero, a timer and a target score', sticker: '🎮' },
  { id: 'me', emoji: '🌟', label: 'All About Me', blurb: '3 things you love (no secrets!)', sticker: '🌟' },
  { id: 'home', emoji: '🏠', label: "Chikoo's Home", blurb: "Chikoo's own site: 3 sections + 1 fun feature", sticker: '🦦', bossOnly: true },
];

export const HOME_PURPOSES: { id: W2HomePurpose; emoji: string; label: string }[] = [
  { id: 'fan', emoji: '💙', label: 'Fan club' },
  { id: 'study', emoji: '📚', label: 'Study buddy' },
  { id: 'game', emoji: '🎮', label: 'Game zone' },
  { id: 'diary', emoji: '📔', label: 'Diary' },
];

export const HOME_SECTIONS: { id: W2HomeSection; emoji: string; label: string; blurb: string }[] = [
  { id: 'about', emoji: '🦦', label: 'About Chikoo', blurb: 'Who is Chikoo?' },
  { id: 'favs', emoji: '⭐', label: 'Favourites', blurb: "3 things Chikoo loves" },
  { id: 'facts', emoji: '💡', label: 'Fun Facts', blurb: '3 cool facts' },
  { id: 'quiz', emoji: '🧠', label: 'Mini Quiz', blurb: '1 question' },
  { id: 'tap', emoji: '🎮', label: 'Tap Game', blurb: 'Catch Chikoo!' },
  { id: 'emojis', emoji: '🖼️', label: 'Emoji Gallery', blurb: 'Pick 3-6 emojis' },
  { id: 'hi', emoji: '👋', label: 'Say Hi', blurb: 'A wave button' },
];

export const HOME_FEATURES: { id: W2HomeFeature; emoji: string; label: string; blurb: string }[] = [
  { id: 'pet', emoji: '🤚', label: 'Pet Chikoo', blurb: 'He reacts + a pet counter' },
  { id: 'mood', emoji: '😊', label: 'Mood switcher', blurb: 'Tap a mood, Chikoo changes' },
  { id: 'dance', emoji: '💃', label: 'Dance button', blurb: 'Chikoo spins + confetti' },
  { id: 'joke', emoji: '😂', label: 'Joke button', blurb: 'Chikoo tells jokes' },
];

export const HOME_EMOJIS: string[] = ['🦦', '💙', '🎧', '🎒', '🐟', '🌊', '⭐', '🚀', '🎮', '🍕', '🌈', '🤖', '📚', '⚽', '🎨', '🔥'];

export const THEMES: { id: string; label: string; bg: string; card: string; accent: string; text: string }[] = [
  { id: 'sunny', label: 'Sunny ☀️', bg: '#fef3c7', card: '#ffffff', accent: '#f97316', text: '#78350f' },
  { id: 'ocean', label: 'Ocean 🌊', bg: '#e0f2fe', card: '#ffffff', accent: '#0284c7', text: '#0c4a6e' },
  { id: 'jungle', label: 'Jungle 🌴', bg: '#dcfce7', card: '#ffffff', accent: '#16a34a', text: '#14532d' },
  { id: 'candy', label: 'Candy 🍭', bg: '#fce7f3', card: '#ffffff', accent: '#db2777', text: '#831843' },
  { id: 'grape', label: 'Grape 🍇', bg: '#f3e8ff', card: '#ffffff', accent: '#9333ea', text: '#581c87' },
  { id: 'mint', label: 'Robot 🤖', bg: '#ecfeff', card: '#ffffff', accent: '#0d9488', text: '#134e4a' },
  { id: 'galaxy', label: 'Galaxy 🌌', bg: '#1e1b4b', card: '#312e81', accent: '#8b5cf6', text: '#ede9fe' },
  { id: 'lava', label: 'Lava 🌋', bg: '#1c1917', card: '#292524', accent: '#ef4444', text: '#fef2f2' },
];

/** Web-safe stacks only (no external font loads). */
export const FONTS: { id: string; label: string; css: string }[] = [
  { id: 'clean', label: 'Clean', css: "system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif" },
  { id: 'comic', label: 'Comic', css: "'Comic Sans MS','Chalkboard SE','Comic Neue',cursive,sans-serif" },
  { id: 'story', label: 'Storybook', css: "Georgia,'Times New Roman',serif" },
  { id: 'coder', label: 'Coder', css: "'Courier New',Courier,monospace" },
];

export const STICKERS: string[] = [
  '🧠', '🐶', '🐱', '🦖', '🚀', '⚽', '🏏', '🎂', '🎮', '🌟', '🦄', '🐼', '🎨', '🎸', '🍕', '🌈', '🦦', '🤖', '👑', '🔥',
];

export const HEROES: string[] = ['🦦', '🐸', '🚀', '⚽', '🦖', '👾', '🐝', '🍩', '⭐', '🐱'];

export const LIMITS = {
  title: 40,
  name: 20,
  age: 2,
  hobby: 24,
  dream: 24,
  topic: 40,
  question: 80,
  answer: 30,
  who: 30,
  fact: 60,
  to: 24,
  message: 160,
  love: 30,
  maxQuestions: 5,
  facts: 3,
  loves: 3,
  tagline: 50,
  about: 120,
  fav: 30,
  minEmojis: 3,
  maxEmojis: 6,
  seconds: [10, 60] as [number, number],
  target: [5, 100] as [number, number],
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

/** Clean a kid string: no control chars, one line, trimmed, clamped by characters (emoji-safe). */
export function cleanText(v: unknown, max: number): string {
  if (typeof v !== 'string' && typeof v !== 'number') return '';
  const s = String(v).replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').replace(/\s+/g, ' ').trim();
  return Array.from(s).slice(0, max).join('').trim();
}

const clampInt = (v: unknown, [lo, hi]: [number, number], dflt: number) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};

/** A typed colour that is safe to put into CSS: #abc, #aabbcc or a plain colour word. */
export function safeColor(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const c = v.trim().toLowerCase();
  if (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(c) || /^[a-z]{3,20}$/.test(c)) return c;
  return undefined;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** JSON that is safe inside <script>. */
const safeJson = (v: unknown) =>
  JSON.stringify(v)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

export function themeOf(id: string) {
  return THEMES.find(t => t.id === id) ?? THEMES[0];
}
export function fontOf(id: string) {
  return FONTS.find(f => f.id === id) ?? FONTS[0];
}
export function templateOf(id: W2Template) {
  return TEMPLATES.find(t => t.id === id) ?? TEMPLATES[0];
}
/** Title shown when the kid has not typed one yet. */
export function fallbackTitle(id: W2Template): string {
  return id === 'home' ? "Chikoo's Home 🏠" : `My ${templateOf(id).label}`;
}

const HOME_SECTION_IDS = HOME_SECTIONS.map(s => s.id) as string[];
const HOME_PURPOSE_IDS = HOME_PURPOSES.map(s => s.id) as string[];
const HOME_FEATURE_IDS = HOME_FEATURES.map(s => s.id) as string[];

/* ------------------------------------------------------------------ */
/* Defaults + sanitising                                               */
/* ------------------------------------------------------------------ */

export function defaultContent(template: W2Template): Record<string, any> {
  switch (template) {
    case 'quiz': return { topic: '', questions: [{ q: '', a: '', w: '' }] } satisfies W2QuizContent;
    case 'fan': return { who: '', facts: ['', '', ''] } satisfies W2FanContent;
    case 'card': return { to: '', message: '' } satisfies W2CardContent;
    case 'tap': return { hero: HEROES[0], seconds: 20, target: 15 } satisfies W2TapContent;
    case 'me': return { loves: ['', '', ''] } satisfies W2MeContent;
    case 'home': return {
      purpose: '', sections: [], tagline: '', feature: '', about: '',
      favs: ['', '', ''], facts: ['', '', ''], quiz: { q: '', a: '', w: '' }, emojis: [],
    } satisfies W2HomeContent;
  }
}

/** Empty project (typing boxes start empty). */
export function defaultProject(template: W2Template): W2ProjectData {
  const t = templateOf(template);
  return {
    template: t.id,
    title: '',
    theme: THEMES[0].id,
    font: FONTS[0].id,
    sticker: t.sticker,
    content: defaultContent(t.id),
    maker: { name: '', age: '', hobby: '', dream: '' },
  };
}

function sanitizeContent(template: W2Template, raw: any): Record<string, any> {
  const c = raw && typeof raw === 'object' ? raw : {};
  switch (template) {
    case 'quiz': {
      const qs = Array.isArray(c.questions) ? c.questions : [];
      const questions: W2QuizQ[] = qs.slice(0, LIMITS.maxQuestions).map((x: any) => ({
        q: cleanText(x?.q, LIMITS.question),
        a: cleanText(x?.a, LIMITS.answer),
        w: cleanText(x?.w, LIMITS.answer),
      }));
      return { topic: cleanText(c.topic, LIMITS.topic), questions: questions.length ? questions : [{ q: '', a: '', w: '' }] };
    }
    case 'fan': {
      const f = Array.isArray(c.facts) ? c.facts : [];
      return { who: cleanText(c.who, LIMITS.who), facts: [0, 1, 2].map(i => cleanText(f[i], LIMITS.fact)) };
    }
    case 'card':
      return { to: cleanText(c.to, LIMITS.to), message: cleanText(c.message, LIMITS.message) };
    case 'tap':
      return {
        hero: HEROES.includes(c.hero) ? c.hero : HEROES[0],
        seconds: clampInt(c.seconds, LIMITS.seconds, 20),
        target: clampInt(c.target, LIMITS.target, 15),
      };
    case 'me': {
      const l = Array.isArray(c.loves) ? c.loves : [];
      return { loves: [0, 1, 2].map(i => cleanText(l[i], LIMITS.love)) };
    }
    case 'home': {
      const secs = (Array.isArray(c.sections) ? c.sections : [])
        .filter((s: unknown, i: number, a: unknown[]) => typeof s === 'string' && HOME_SECTION_IDS.includes(s) && a.indexOf(s) === i)
        .slice(0, 3) as W2HomeSection[];
      const has = (s: W2HomeSection) => secs.includes(s);
      const favs = Array.isArray(c.favs) ? c.favs : [];
      const facts = Array.isArray(c.facts) ? c.facts : [];
      const q = c.quiz && typeof c.quiz === 'object' ? c.quiz : {};
      const em = (Array.isArray(c.emojis) ? c.emojis : [])
        .filter((e: unknown, i: number, a: unknown[]) => typeof e === 'string' && HOME_EMOJIS.includes(e) && a.indexOf(e) === i)
        .slice(0, LIMITS.maxEmojis);
      // Only the 3 picked sections keep their text (nothing hidden gets stored).
      const out: W2HomeContent = {
        purpose: HOME_PURPOSE_IDS.includes(c.purpose) ? c.purpose : '',
        sections: secs,
        tagline: cleanText(c.tagline, LIMITS.tagline),
        feature: HOME_FEATURE_IDS.includes(c.feature) ? c.feature : '',
        about: has('about') ? cleanText(c.about, LIMITS.about) : '',
        favs: [0, 1, 2].map(i => (has('favs') ? cleanText(favs[i], LIMITS.fav) : '')),
        facts: [0, 1, 2].map(i => (has('facts') ? cleanText(facts[i], LIMITS.fact) : '')),
        quiz: has('quiz')
          ? { q: cleanText(q.q, LIMITS.question), a: cleanText(q.a, LIMITS.answer), w: cleanText(q.w, LIMITS.answer) }
          : { q: '', a: '', w: '' },
        emojis: has('emojis') ? em : [],
      };
      return out as unknown as Record<string, any>;
    }
  }
}

/**
 * Turn anything (a saved draft, a request body) into a safe project: whitelisted ids, clamped
 * strings, unknown keys dropped. Never throws; bad input gives a safe default.
 * (It does NOT check for personal info: call projectPersonalInfo() for that.)
 */
export function sanitizeProject(input: unknown): W2ProjectData {
  const p: any = input && typeof input === 'object' ? input : {};
  const template: W2Template = TEMPLATES.some(t => t.id === p.template) ? p.template : 'quiz';
  const m = p.maker && typeof p.maker === 'object' ? p.maker : {};
  const age = cleanText(m.age, 4).replace(/\D/g, '').slice(0, LIMITS.age);
  const out: W2ProjectData = {
    template,
    title: cleanText(p.title, LIMITS.title),
    theme: THEMES.some(t => t.id === p.theme) ? p.theme : THEMES[0].id,
    font: FONTS.some(f => f.id === p.font) ? p.font : FONTS[0].id,
    sticker: STICKERS.includes(p.sticker) ? p.sticker : templateOf(template).sticker,
    content: sanitizeContent(template, p.content),
    maker: {
      name: cleanText(m.name, LIMITS.name),
      age,
      hobby: cleanText(m.hobby, LIMITS.hobby),
      dream: cleanText(m.dream, LIMITS.dream),
    },
  };
  const cc = safeColor(p.customColor);
  if (cc) out.customColor = cc;
  return out;
}

/* ------------------------------------------------------------------ */
/* Safety filter (client AND server)                                   */
/* ------------------------------------------------------------------ */

/** Returns a kid-friendly reason if the text looks like personal info, else null. */
export function findPersonalInfo(text: string): string | null {
  if (!text) return null;
  const t = String(text).normalize('NFKC');
  const low = t.toLowerCase();
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(t) || /\b(g ?mail|yahoo|hotmail|outlook)\b/.test(low)) return 'That looks like an email. No emails! 📧🔒';
  if (t.includes('@')) return 'No @ handles! Keep it safe 🔒';
  // 7+ digits, even with spaces, dots, dashes or brackets between them.
  if (/(?:\+?\d[\s\-().]*){7,}/.test(t)) return 'That looks like a phone number. No phone numbers! 📵';
  if (/https?:|www\.|\.(?:com|in|net|org|io|co|me|app|xyz|info|ly|gg|tv)\b|\/\//.test(low)) return 'No links, please! 🔗🚫';
  if (/\b(insta(?:gram)?|snap(?:chat)?|whats ?app|facebook|telegram|discord|tiktok|youtube\.|my channel)\b/.test(low)) return 'No social media names! Keep it safe 🔒';
  if (/\b(street|road|lane|avenue|flat no|house no|apartment|apt|block no|pin ?code|zip ?code|colony|sector \d+|my address|i live at|i live in)\b/.test(low)) return 'No home address! Keep it safe 🏠🔒';
  if (/\b(school|vidyalaya|convent|my class teacher)\b/.test(low)) return 'No school names! Keep it safe 🏫🔒';
  if (/\b(password|passcode|pin is)\b/.test(low)) return 'Never share passwords! 🔑🔒';
  return null;
}

/** Every kid-written string in a project. */
export function projectStrings(p: W2ProjectData): string[] {
  const c: any = p.content ?? {};
  const out: string[] = [p.title, p.maker?.name, p.maker?.age, p.maker?.hobby, p.maker?.dream];
  switch (p.template) {
    case 'quiz':
      out.push(c.topic);
      (c.questions ?? []).forEach((q: any) => out.push(q?.q, q?.a, q?.w));
      break;
    case 'fan': out.push(c.who, ...(c.facts ?? [])); break;
    case 'card': out.push(c.to, c.message); break;
    case 'me': out.push(...(c.loves ?? [])); break;
    case 'tap': break;
    case 'home':
      out.push(c.tagline, c.about, ...(c.favs ?? []), ...(c.facts ?? []), c.quiz?.q, c.quiz?.a, c.quiz?.w);
      break;
  }
  return out.filter((s): s is string => typeof s === 'string' && s.length > 0);
}

/** Runs findPersonalInfo over every kid string (each one on its own, so quiz numbers don't add up to a "phone"). */
export function projectPersonalInfo(p: W2ProjectData): string | null {
  for (const s of projectStrings(p)) {
    const r = findPersonalInfo(s);
    if (r) return r;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* "Is it ready?" checks (used by the maker steps and the server)      */
/* ------------------------------------------------------------------ */

const filled = (s: unknown, n = 1) => typeof s === 'string' && Array.from(s.trim()).length >= n;

export function contentProblem(p: W2ProjectData): string | null {
  const c: any = p.content ?? {};
  switch (p.template) {
    case 'quiz': {
      const qs: W2QuizQ[] = c.questions ?? [];
      const done = qs.filter(q => filled(q.q, 3) && filled(q.a) && filled(q.w));
      for (let i = 0; i < qs.length; i++) {
        const q = qs[i];
        const any = filled(q.q) || filled(q.a) || filled(q.w);
        if (any && !(filled(q.q, 3) && filled(q.a) && filled(q.w))) return `Finish question ${i + 1} (question, right and wrong answer).`;
        if (filled(q.a) && q.a.trim().toLowerCase() === q.w.trim().toLowerCase()) return `Question ${i + 1}: right and wrong can't be the same!`;
      }
      return done.length ? null : 'Write at least 1 question.';
    }
    case 'fan':
      if (!filled(c.who, 2)) return 'Who is your page about?';
      return (c.facts ?? []).filter((f: string) => filled(f, 2)).length >= 3 ? null : 'Write 3 fun facts.';
    case 'card':
      if (!filled(c.to, 2)) return 'Who is the card for?';
      return filled(c.message, 4) ? null : 'Write your message.';
    case 'tap':
      return HEROES.includes(c.hero) ? null : 'Pick a hero.';
    case 'me':
      return (c.loves ?? []).filter((f: string) => filled(f, 2)).length >= 3 ? null : 'Write 3 things you love.';
    case 'home': {
      const plan = homePlanProblem(p);
      if (plan) return plan;
      if (!c.feature || !HOME_FEATURE_IDS.includes(c.feature)) return 'Pick 1 interactive feature.';
      if (!filled(c.tagline, 3)) return 'Write a tagline (3+ letters).';
      for (const s of c.sections as W2HomeSection[]) {
        const r = homeSectionProblem(c, s);
        if (r) return r;
      }
      return null;
    }
  }
  return null;
}

/** Home plan (boss step 1): purpose + 3 sections. */
export function homePlanProblem(p: W2ProjectData): string | null {
  const c: any = p.content ?? {};
  if (!c.purpose || !HOME_PURPOSE_IDS.includes(c.purpose)) return 'Pick what your home is for.';
  const secs = (Array.isArray(c.sections) ? c.sections : []).filter((s: string) => HOME_SECTION_IDS.includes(s));
  if (secs.length < 3) return `Pick 3 sections (${secs.length}/3).`;
  return null;
}

/** What is still missing in one home section (null = ready). */
export function homeSectionProblem(c: any, s: W2HomeSection): string | null {
  switch (s) {
    case 'about': return filled(c.about, 4) ? null : 'Write about Chikoo.';
    case 'favs': return (c.favs ?? []).filter((f: string) => filled(f, 2)).length >= 3 ? null : "Write 3 of Chikoo's favourites.";
    case 'facts': return (c.facts ?? []).filter((f: string) => filled(f, 2)).length >= 3 ? null : 'Write 3 fun facts.';
    case 'quiz': {
      const q = c.quiz ?? {};
      if (!(filled(q.q, 3) && filled(q.a) && filled(q.w))) return 'Finish the quiz (question, right and wrong answer).';
      return q.a.trim().toLowerCase() === q.w.trim().toLowerCase() ? "Quiz: right and wrong can't be the same!" : null;
    }
    case 'emojis': return (c.emojis ?? []).length >= LIMITS.minEmojis ? null : `Pick at least ${LIMITS.minEmojis} emojis for the gallery.`;
    case 'tap':
    case 'hi':
      return null;
  }
  return null;
}

export function designProblem(p: W2ProjectData): string | null {
  return filled(p.title, 3) ? null : 'Give your app a title (3+ letters).';
}

export function makerProblem(p: W2ProjectData): string | null {
  const m = p.maker;
  if (!filled(m?.name, 2)) return 'Type your first name.';
  const age = Number(m.age);
  if (!/^\d{1,2}$/.test(m.age || '') || age < 4 || age > 99) return 'Type your age as a number.';
  if (!filled(m.hobby, 2)) return 'What do you love doing?';
  if (!filled(m.dream, 2)) return 'What is your dream?';
  return null;
}

/** null when the project can be published. */
export function projectProblem(p: W2ProjectData): string | null {
  return contentProblem(p) ?? designProblem(p) ?? makerProblem(p) ?? projectPersonalInfo(p);
}

/** Fills empty fields with sample text so the live preview never looks blank (preview only, never publish this). */
export function withSamples(p: W2ProjectData): W2ProjectData {
  const c: any = JSON.parse(JSON.stringify(p.content ?? {}));
  const or = (v: any, d: string) => (typeof v === 'string' && v.trim() ? v : d);
  switch (p.template) {
    case 'quiz':
      c.topic = or(c.topic, 'Can you get them all? 🤔');
      c.questions = (c.questions?.length ? c.questions : [{}]).map((q: any, i: number) => ({
        q: or(q?.q, `Your question ${i + 1}…`), a: or(q?.a, 'Right ✅'), w: or(q?.w, 'Wrong ❌'),
      }));
      break;
    case 'fan':
      c.who = or(c.who, 'My hero');
      c.facts = [0, 1, 2].map(i => or(c.facts?.[i], `Fun fact ${i + 1}…`));
      break;
    case 'card':
      c.to = or(c.to, 'Someone special');
      c.message = or(c.message, 'Your message goes here… 💌');
      break;
    case 'me':
      c.loves = [0, 1, 2].map(i => or(c.loves?.[i], `Thing I love ${i + 1}`));
      break;
    case 'home': {
      const FAV = ['Fish 🐟', 'Coding 💻', 'Swimming 🏊'];
      const FACT = ['Otters hold hands when they sleep 🤝', 'Chikoo never takes off his headphones 🎧', 'Otters have a favourite rock 🪨'];
      c.tagline = or(c.tagline, 'Welcome to my home! 🏠');
      c.feature = c.feature || 'pet';
      c.about = or(c.about, 'Chikoo is a blue otter who loves to code! 💙');
      c.favs = [0, 1, 2].map(i => or(c.favs?.[i], FAV[i]));
      c.facts = [0, 1, 2].map(i => or(c.facts?.[i], FACT[i]));
      const q = c.quiz ?? {};
      c.quiz = { q: or(q.q, "What colour is Chikoo's hoodie?"), a: or(q.a, 'Red ❤️'), w: or(q.w, 'Green 💚') };
      if (!Array.isArray(c.emojis) || !c.emojis.length) c.emojis = ['🦦', '💙', '🎧'];
      break;
    }
  }
  return {
    ...p,
    title: or(p.title, fallbackTitle(p.template)),
    content: c,
    maker: {
      name: or(p.maker?.name, 'You'),
      age: or(p.maker?.age, ''),
      hobby: or(p.maker?.hobby, ''),
      dream: or(p.maker?.dream, ''),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Renderer                                                            */
/* ------------------------------------------------------------------ */

export function footerText(m: W2Maker): string {
  const parts: string[] = [];
  if (m?.name) parts.push(`Made by ${m.name}${m.age ? `, ${m.age}` : ''}`);
  if (m?.hobby) parts.push(`Loves ${m.hobby}`);
  if (m?.dream) parts.push(`Dream: ${m.dream}`);
  parts.push('Built with MR Chikoo 🦦');
  return parts.join(' · ');
}

const CONFETTI_JS = `function boom(n){n=n||70;var C=['#f97316','#facc15','#22c55e','#3b82f6','#ec4899','#a855f7'];for(var i=0;i<n;i++){var e=document.createElement('i');e.className='cf';e.style.left=Math.random()*100+'vw';e.style.background=C[i%C.length];e.style.animationDuration=(1.6+Math.random()*1.6)+'s';e.style.animationDelay=(Math.random()*.4)+'s';e.style.transform='rotate('+Math.random()*360+'deg)';document.body.appendChild(e);setTimeout(function(x){return function(){x.remove()}}(e),3800)}}
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
var V=document.getElementById('v');`;

const TEMPLATE_JS: Record<W2Template, string> = {
  quiz: `var Q=(D.c.questions||[]).filter(function(q){return q.q&&q.a&&q.w}),i=0,s=0;
function start(){V.innerHTML='';var c=h('div','card');c.append(h('p','big',D.c.topic||'Ready?'),h('p','muted',Q.length+(Q.length==1?' question':' questions')));var b=h('button','btn','Start Quiz ▶');b.onclick=function(){i=0;s=0;ask()};c.append(b);V.append(c)}
function ask(){var q=Q[i];V.innerHTML='';var c=h('div','card');c.append(h('p','muted','Question '+(i+1)+' of '+Q.length+' · ⭐ '+s),h('p','big',q.q));var row=h('div','col'),msg=h('p','msg',''),done=false;
(Math.random()<.5?[q.a,q.w]:[q.w,q.a]).forEach(function(t){var b=h('button','btn opt',t);b.onclick=function(){if(done)return;done=true;if(t===q.a){s++;b.classList.add('ok');msg.textContent='Right! 🎉'}else{b.classList.add('no');msg.textContent='Oops! It is '+q.a}var nx=h('button','btn ghost',i+1<Q.length?'Next ➜':'See my score 🏁');nx.onclick=function(){i++;i<Q.length?ask():end()};c.append(nx)};row.append(b)});c.append(row,msg);V.append(c)}
function end(){V.innerHTML='';var c=h('div','card');c.append(h('p','huge',s+' / '+Q.length+' ⭐'),h('p','big',s===Q.length?'Perfect! 🏆':s>0?'Nice try! 👏':'Try again! 💪'));var b=h('button','btn','Play again 🔁');b.onclick=start;c.append(b);V.append(c);if(s===Q.length)boom()}
start();`,

  fan: `var n=Number(D.likes)||0,liked=false,K='liked_'+(D.slug||'preview');try{liked=localStorage.getItem(K)==='1'}catch(e){}
var c=h('div','card');c.append(h('p','muted','All about'),h('p','big',D.c.who));var ul=h('div','col');(D.c.facts||[]).forEach(function(f,k){if(!f)return;var r=h('div','fact');r.append(h('span','num',String(k+1)),h('span','',f));r.onclick=function(){r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop')};ul.append(r)});c.append(ul);
var lb=h('button','btn like',''),cnt=h('span','cnt','');function draw(){lb.textContent=liked?'❤️ Liked!':'🤍 Like';cnt.textContent=n+(n==1?' like':' likes')}draw();
lb.onclick=function(){if(liked){boom(20);return}liked=true;n++;draw();boom(40);try{localStorage.setItem(K,'1')}catch(e){}
if(D.likesUrl){fetch(D.likesUrl,{method:'POST'}).then(function(r){return r.json()}).then(function(j){if(j&&typeof j.likes=='number'){n=j.likes;draw()}}).catch(function(){})}};
var lr=h('div','row');lr.append(lb,cnt);c.append(lr);V.append(c);`,

  card: `var opened=false,c=h('div','card env'),ic=h('p','huge','💌'),to=h('p','big','To '+D.c.to),hint=h('p','muted','Tap to open! 👆');c.append(ic,to,hint);
c.onclick=function(){if(opened){boom(50);return}opened=true;c.classList.add('opened');ic.textContent='🎉';hint.remove();var m=h('p','msg2',D.c.message);c.append(m);if(D.m&&D.m.name)c.append(h('p','muted','From '+D.m.name+' 💖'));boom(110)};V.append(c);`,

  tap: `var S=Number(D.c.seconds)||20,T=Number(D.c.target)||15,score=0,left=S,tm=null,mv=null;
var c=h('div','card'),bar=h('div','row'),sc=h('span','pill','⭐ 0'),tl=h('span','pill','⏱ '+S+'s');bar.append(sc,tl);var ar=h('div','arena'),hero=h('button','hero',D.c.hero||'🦦');hero.style.display='none';ar.append(hero);var msg=h('p','big','Tap the '+(D.c.hero||'🦦')+' '+T+' times in '+S+' seconds!'),go=h('button','btn','Play ▶');
c.append(bar,ar,msg,go);V.append(c);
function jump(){var W=ar.clientWidth-56,H=ar.clientHeight-56;hero.style.left=Math.max(0,Math.random()*W)+'px';hero.style.top=Math.max(0,Math.random()*H)+'px'}
hero.onclick=function(){if(!tm)return;score++;sc.textContent='⭐ '+score;hero.classList.remove('hit');void hero.offsetWidth;hero.classList.add('hit');jump()};
go.onclick=function(){score=0;left=S;sc.textContent='⭐ 0';tl.textContent='⏱ '+S+'s';msg.textContent='Go go go! 🔥';go.style.display='none';hero.style.display='block';jump();mv=setInterval(jump,900);
tm=setInterval(function(){left--;tl.textContent='⏱ '+left+'s';if(left<=0){clearInterval(tm);clearInterval(mv);tm=null;hero.style.display='none';var win=score>=T;msg.textContent=win?'You WIN! '+score+' ⭐ 🏆':'Score '+score+'. Target '+T+'. Again! 💪';go.textContent='Play again 🔁';go.style.display='inline-block';if(win)boom()}},1000)};`,

  me: `var c=h('div','card');c.append(h('p','huge','👋'),h('p','big','Hi! I am '+((D.m&&D.m.name)||'me')+'!'));var r=h('div','chips');if(D.m.age)r.append(h('span','pill','🎂 '+D.m.age+' years old'));if(D.m.hobby)r.append(h('span','pill','💛 Loves '+D.m.hobby));if(D.m.dream)r.append(h('span','pill','🚀 Dream: '+D.m.dream));c.append(r,h('p','muted','3 things I love'));
var ul=h('div','col'),E=['💖','⭐','🌈'];(D.c.loves||[]).forEach(function(f,k){if(!f)return;var x=h('button','fact',E[k%3]+' '+f);x.onclick=function(){boom(25)};ul.append(x)});c.append(ul);V.append(c);`,

  home: `var C=D.c||{},ID=D.slug||'preview',W=h('div','col hv');V.append(W);
function st(k,d){try{return Number(localStorage.getItem(k+'_'+ID))||d}catch(e){return d}}
function sv(k,v){try{localStorage.setItem(k+'_'+ID,String(v))}catch(e){}}
var PUR={fan:'💙 Fan club',study:'📚 Study buddy',game:'🎮 Game zone',diary:'📔 Diary'};
var SEC={about:'🦦 About',favs:'⭐ Favourites',facts:'💡 Facts',quiz:'🧠 Quiz',tap:'🎮 Game',emojis:'🖼️ Gallery',hi:'👋 Say Hi'};
var hero=h('div','card'),ck=h('div','ck'),im=h('img','ckimg');im.alt='Chikoo';im.src=(D.ab||'')+'/w2/wave.webp';im.onerror=function(){im.style.display='none';ck.append(h('span','ckemo','🦦'))};ck.append(im);
var bub=h('p','bub',C.tagline||'Welcome to my home!');
if(PUR[C.purpose])hero.append(h('span','pill',PUR[C.purpose]));hero.append(bub,ck);
function anim(c){ck.classList.remove('pop','wig2','dance');void ck.offsetWidth;ck.classList.add(c)}
var F=C.feature;
if(F==='pet'){var pn=st('pets',0),pc=h('p','muted',''),PR=['Hehe! That tickles! 😆','More please! 🥰','Best friend ever! 💙','Otter-ly happy! 🦦'];function pd(){pc.textContent='🤚 Pets: '+pn}pd();var pb=h('button','btn','🤚 Pet Chikoo');pb.onclick=function(){pn++;pd();bub.textContent=PR[pn%PR.length];anim('wig2');if(pn%10===0)boom(40);sv('pets',pn)};hero.append(pb,pc)}
else if(F==='mood'){var MO=[['😊 Happy',(D.ab||'')+'/w2/wave.webp','I feel happy today! 😊'],['🤔 Think',(D.ab||'')+'/w2/think.webp','Hmm… let me think 🤔'],['🤩 Wow',(D.ab||'')+'/w2/wow.webp','WOW! This is amazing! 🤩'],['😎 Cool',(D.ab||'')+'/w2/thumbs.webp','Looking cool! 😎']],mr=h('div','row');MO.forEach(function(m){var b=h('button','btn ghost sm',m[0]);b.onclick=function(){im.src=m[1];bub.textContent=m[2];anim('pop')};mr.append(b)});hero.append(h('p','muted','Change my mood! 👇'),mr)}
else if(F==='dance'){var dn=st('dances',0),dc=h('p','muted',''),DB=['Woohoo! 💃','Spin spin spin! 🌀','Dance party! 🎉','Otter moves! 🕺'];function dd(){dc.textContent='💃 Dances: '+dn}dd();var db=h('button','btn','💃 Make Chikoo dance');db.onclick=function(){dn++;dd();bub.textContent=DB[dn%DB.length];anim('dance');boom(30);sv('dances',dn)};hero.append(db,dc)}
else if(F==='joke'){var J=['Why did the otter cross the river? To get to the otter side! 🦦','Why do coders love nature? It has so many bugs! 🐞','What does an otter drink? Otter-ange juice! 🍊','What do you call a sleepy otter? An otter-nap! 😴','Why was the robot so calm? It had nerves of steel! 🤖'],jk=-1,jb=h('button','btn','😂 Tell me a joke');jb.onclick=function(){jk=(jk+1)%J.length;bub.textContent=J[jk];anim('pop')};hero.append(jb)}
W.append(hero);
var S=(C.sections||[]).filter(function(s){return SEC[s]}),tm=null,mv=null,BT=[];
function stop(){if(tm)clearInterval(tm);if(mv)clearInterval(mv);tm=mv=null}
function card(t){var c=h('div','card');c.append(h('p','big',t));return c}
function make(s){
if(s==='about'){var c=card('🦦 About Chikoo');c.append(h('p','txt',C.about||''));return c}
if(s==='favs'){var c=card("⭐ Chikoo's Favourites"),l=h('div','col');(C.favs||[]).forEach(function(f){if(f){var r=h('button','fact','⭐ '+f);r.onclick=function(){r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop')};l.append(r)}});c.append(l);return c}
if(s==='facts'){var c=card('💡 Fun Facts'),l=h('div','col');(C.facts||[]).forEach(function(f,k){if(!f)return;var r=h('div','fact');r.append(h('span','num',String(k+1)),h('span','',f));r.onclick=function(){r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop')};l.append(r)});c.append(l);return c}
if(s==='quiz'){var c=card('🧠 Mini Quiz'),q=C.quiz||{};function ask(){c.innerHTML='';c.append(h('p','big','🧠 Mini Quiz'),h('p','txt',q.q||''));var r=h('div','col'),m=h('p','msg',''),dn=false;(Math.random()<.5?[q.a,q.w]:[q.w,q.a]).forEach(function(t){var b=h('button','btn opt',t);b.onclick=function(){if(dn)return;dn=true;if(t===q.a){b.classList.add('ok');m.textContent='Right! 🎉';boom(50)}else{b.classList.add('no');m.textContent='Oops! It is '+q.a}var a=h('button','btn ghost','Again 🔁');a.onclick=ask;c.append(a)};r.append(b)});c.append(r,m)}ask();return c}
if(s==='tap'){var c=card('🎮 Catch Chikoo!'),sc=h('span','pill','⭐ 0'),tl=h('span','pill','⏱ 10s'),bar=h('div','row'),ar=h('div','arena sm'),he=h('button','hero','🦦'),m=h('p','txt','Tap Chikoo as many times as you can in 10 seconds!'),go=h('button','btn','Play ▶'),best=st('best',0),score=0,left=10;bar.append(sc,tl);he.style.display='none';ar.append(he);c.append(bar,ar,m,go);
function jump(){var X=ar.clientWidth-56,Y=ar.clientHeight-56;he.style.left=Math.max(0,Math.random()*X)+'px';he.style.top=Math.max(0,Math.random()*Y)+'px'}
he.onclick=function(){if(!tm)return;score++;sc.textContent='⭐ '+score;he.classList.remove('hit');void he.offsetWidth;he.classList.add('hit');jump()};
go.onclick=function(){stop();score=0;left=10;sc.textContent='⭐ 0';tl.textContent='⏱ 10s';m.textContent='Go go go! 🔥';go.style.display='none';he.style.display='block';jump();mv=setInterval(jump,850);tm=setInterval(function(){left--;tl.textContent='⏱ '+left+'s';if(left<=0){stop();he.style.display='none';var nb=score>best;if(nb){best=score;sv('best',best)}m.textContent=(nb?'New best! ':'Score: ')+score+' ⭐ (best '+best+')';go.textContent='Play again 🔁';go.style.display='inline-block';if(nb)boom()}},1000)};return c}
if(s==='emojis'){var c=card('🖼️ Emoji Gallery'),g=h('div','eg');(C.emojis||[]).forEach(function(e){var b=h('button','em',e);b.onclick=function(){b.classList.remove('pop');void b.offsetWidth;b.classList.add('pop');boom(12)};g.append(b)});c.append(g,h('p','muted','Tap them! 👆'));return c}
if(s==='hi'){var c=card('👋 Say Hi'),n=st('his',0),HI=['Hi friend! 👋','Hello hello! 🦦','Yay, a visitor! 🎉','Thanks for coming! 💙'],t=h('p','txt','Say hi to Chikoo!'),k=h('p','muted',''),b=h('button','btn','👋 Say hi!');function kd(){k.textContent=n+(n==1?' hi':' his')+' so far'}kd();b.onclick=function(){n++;kd();t.textContent=HI[n%HI.length];sv('his',n);boom(15)};c.append(t,b,k);return c}
return card('')}
if(S.length){var nav=h('div','tabs'),box=h('div','col');S.forEach(function(s,i){var b=h('button','tab',SEC[s]);b.onclick=function(){show(i)};BT.push(b);nav.append(b)});
function show(i){stop();BT.forEach(function(b,j){b.classList.toggle('on',j===i)});box.innerHTML='';box.append(make(S[i]))}
W.append(nav,box);show(0)}`,
};

const homeCss = (accent: string) => `.hv{gap:12px}
.ck{width:130px;height:130px;display:flex;align-items:center;justify-content:center}
.ckimg{max-width:100%;max-height:100%;object-fit:contain;filter:drop-shadow(0 6px 8px rgba(0,0,0,.18))}
.ckemo{font-size:90px;line-height:1}
.bub{position:relative;margin:0;background:rgba(127,127,127,.14);border-radius:18px;padding:9px 14px;font-size:16px;font-weight:800;line-height:1.35;word-break:break-word}
.bub:after{content:'';position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:rgba(127,127,127,.14)}
.btn.sm{font-size:14px;padding:8px 12px;min-height:40px}
.wig2{animation:wig2 .6s}@keyframes wig2{20%{transform:rotate(-10deg) scale(1.05)}40%{transform:rotate(9deg)}60%{transform:rotate(-6deg)}80%{transform:rotate(3deg)}}
.dance{animation:dance 1s}@keyframes dance{25%{transform:translateY(-18px) rotate(-90deg)}50%{transform:translateY(0) rotate(-180deg)}75%{transform:translateY(-18px) rotate(-270deg)}100%{transform:rotate(-360deg)}}
.tabs{display:flex;gap:6px;width:100%;position:sticky;top:0;z-index:2;padding:4px 0}
.tab{appearance:none;flex:1;border:0;font:inherit;font-size:13px;font-weight:800;color:inherit;background:rgba(127,127,127,.16);border-radius:14px;padding:8px 4px;min-height:42px;cursor:pointer;word-break:break-word}
.tab.on{background:${accent};color:#fff;text-shadow:0 1px 1px rgba(0,0,0,.3);box-shadow:0 3px 0 rgba(0,0,0,.2)}
.txt{margin:0;font-size:16px;font-weight:700;line-height:1.45;word-break:break-word}
.eg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;width:100%}
.em{appearance:none;border:0;background:rgba(127,127,127,.12);border-radius:16px;font-size:40px;min-height:70px;cursor:pointer}
.arena.sm{height:220px}`;

/**
 * Full standalone HTML page for a project. Escape-safe: kid strings are HTML-escaped in markup
 * and only reach the page script as safe JSON (then written with textContent).
 */
export function renderProjectHtml(
  input: W2ProjectData,
  opts: { slug?: string; version?: number; likesUrl?: string; manifestUrl?: string; likes?: number; assetBase?: string } = {},
): string {
  const p = sanitizeProject(input);
  const th = themeOf(p.theme);
  const accent = p.customColor || th.accent;
  const font = fontOf(p.font).css;
  const title = p.title || fallbackTitle(p.template);
  const version = Math.max(1, Math.floor(Number(opts.version) || 1));
  const data = {
    t: p.template,
    c: p.content,
    m: p.maker,
    slug: opts.slug || '',
    likes: Math.max(0, Math.floor(Number(opts.likes) || 0)),
    likesUrl: opts.likesUrl || '',
    // Absolute origin for Chikoo images in sandboxed previews (relative URLs are blocked there).
    ab: /^https?:\/\/[a-z0-9.:-]+$/i.test(opts.assetBase || '') ? opts.assetBase : '',
  };
  const css = `*{box-sizing:border-box}html,body{margin:0}
body{min-height:100vh;background:${th.bg};color:${th.text};font-family:${font};display:flex;flex-direction:column;align-items:center;-webkit-tap-highlight-color:transparent;overflow-x:hidden}
.app{width:100%;max-width:480px;flex:1;padding:18px 14px 8px;display:flex;flex-direction:column;align-items:center;text-align:center;gap:12px}
header{display:flex;flex-direction:column;align-items:center;gap:4px}
.stk{font-size:46px;line-height:1;animation:bob 2.4s ease-in-out infinite}
@keyframes bob{50%{transform:translateY(-6px) rotate(-4deg)}}
h1{margin:0;font-size:25px;line-height:1.2;word-break:break-word}
.ver{display:inline-block;background:${accent};color:#fff;border-radius:999px;font-size:11px;font-weight:800;padding:2px 9px;text-shadow:0 1px 1px rgba(0,0,0,.3)}
#v{width:100%}
.card{width:100%;background:${th.card};border-radius:22px;padding:16px;display:flex;flex-direction:column;align-items:center;gap:10px;box-shadow:0 6px 0 rgba(0,0,0,.08),0 12px 26px rgba(0,0,0,.08)}
.btn{appearance:none;border:0;background:${accent};color:#fff;font:inherit;font-weight:800;font-size:17px;padding:12px 22px;border-radius:999px;min-height:46px;box-shadow:0 4px 0 rgba(0,0,0,.25);cursor:pointer;text-shadow:0 1px 2px rgba(0,0,0,.3);word-break:break-word}
.btn:active{transform:translateY(3px);box-shadow:0 1px 0 rgba(0,0,0,.25)}
.btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px ${accent};text-shadow:none}
.btn.ok{background:#22c55e}.btn.no{background:#ef4444}
.col{display:flex;flex-direction:column;gap:8px;width:100%}
.row{display:flex;align-items:center;justify-content:center;gap:10px;flex-wrap:wrap;width:100%}
.chips{display:flex;flex-wrap:wrap;justify-content:center;gap:6px}
.big{margin:0;font-size:20px;font-weight:800;line-height:1.3;word-break:break-word}
.huge{margin:0;font-size:44px;font-weight:900;line-height:1.1}
.muted{margin:0;font-size:13px;font-weight:700;opacity:.7}
.msg{margin:0;min-height:22px;font-size:17px;font-weight:800}
.msg2{margin:0;font-size:19px;font-weight:700;line-height:1.45;white-space:pre-wrap;word-break:break-word;animation:pop .5s}
.pill{background:rgba(127,127,127,.16);border-radius:999px;padding:5px 11px;font-size:13px;font-weight:800}
.fact{appearance:none;border:0;font:inherit;color:inherit;display:flex;align-items:center;gap:10px;text-align:left;background:rgba(127,127,127,.12);border-radius:14px;padding:10px 12px;font-size:15px;font-weight:700;min-height:44px;width:100%;cursor:pointer;word-break:break-word}
.num{flex:none;width:26px;height:26px;border-radius:999px;background:${accent};color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:900}
.pop{animation:pop .4s}@keyframes pop{40%{transform:scale(1.07)}}
.like{font-size:18px}.cnt{font-weight:800}
.env{cursor:pointer;min-height:240px;justify-content:center;transition:transform .2s}.env:not(.opened){animation:wig 2s ease-in-out infinite}
@keyframes wig{0%,100%{transform:rotate(0)}10%{transform:rotate(-3deg)}20%{transform:rotate(3deg)}30%{transform:rotate(0)}}
.arena{position:relative;width:100%;height:260px;border-radius:16px;background:rgba(127,127,127,.12);overflow:hidden;touch-action:manipulation}
.hero{position:absolute;width:56px;height:56px;border:0;background:none;font-size:44px;line-height:56px;padding:0;cursor:pointer;transition:left .25s,top .25s}
.hero.hit{animation:pop .25s}
footer{width:100%;max-width:480px;padding:12px 14px 20px;font-size:12px;font-weight:600;opacity:.8;text-align:center;line-height:1.5;word-break:break-word}
.cf{position:fixed;top:-12px;width:9px;height:14px;border-radius:2px;z-index:9;pointer-events:none;animation:fall 2.4s linear forwards}
@keyframes fall{to{top:105vh;transform:rotate(720deg)}}${p.template === 'home' ? `\n${homeCss(accent)}` : ''}`;

  const head = [
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    '<meta name="robots" content="noindex">',
    `<meta name="theme-color" content="${esc(th.bg)}">`,
    '<meta name="apple-mobile-web-app-capable" content="yes">',
    '<meta name="mobile-web-app-capable" content="yes">',
    `<meta name="apple-mobile-web-app-title" content="${esc(title)}">`,
    opts.manifestUrl ? `<link rel="manifest" href="${esc(opts.manifestUrl)}">` : '',
    `<title>${esc(title)}</title>`,
    `<style>${css}</style>`,
  ].join('');

  return `<!doctype html><html lang="en"><head>${head}</head><body>
<main class="app"><header><div class="stk">${esc(p.sticker)}</div><h1>${esc(title)}</h1>${version > 1 ? `<span class="ver">v${version}</span>` : ''}</header><section id="v"></section></main>
<footer>${esc(footerText(p.maker))}</footer>
<script>(function(){var D=${safeJson(data)};
${CONFETTI_JS}
${TEMPLATE_JS[p.template]}
})();</script>
</body></html>`;
}
