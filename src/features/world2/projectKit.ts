/**
 * World 2 Lesson 1.8 "Ship It!": the kid's own published project.
 *
 * Shared by the CLIENT (live phone preview in W2ProjectMaker / W2Publish) and the SERVER
 * (server_w2.ts renders the real page at /p/:slug). Pure TS: no React, no DOM, no browser APIs.
 *
 * One engine: the template = HTML + JS, the theme/font = CSS, the kid's content = JSON.
 * Every kid string is escaped (HTML) or embedded as safe JSON and written with textContent.
 */

export type W2Template = 'quiz' | 'fan' | 'card' | 'tap' | 'me';

export interface W2Maker { name: string; age: string; hobby: string; dream: string }

export interface W2QuizQ { q: string; a: string; w: string }

/** Per-template content (what the kid fills in). */
export interface W2QuizContent { topic: string; questions: W2QuizQ[] }
export interface W2FanContent { who: string; facts: string[] }
export interface W2CardContent { to: string; message: string }
export interface W2TapContent { hero: string; seconds: number; target: number }
export interface W2MeContent { loves: string[] }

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

export const TEMPLATES: { id: W2Template; emoji: string; label: string; blurb: string; sticker: string }[] = [
  { id: 'quiz', emoji: '🧠', label: 'Quiz App', blurb: 'Up to 5 questions. Your 1.6 question comes first!', sticker: '🧠' },
  { id: 'fan', emoji: '🐶', label: 'Fan / Pet Page', blurb: 'Your pet, hero or sport + 3 fun facts + a ❤️ button', sticker: '🐶' },
  { id: 'card', emoji: '🎂', label: 'Greeting Card', blurb: 'A message for someone. Tap → confetti!', sticker: '🎂' },
  { id: 'tap', emoji: '🎮', label: 'Tap Game', blurb: 'Pick a hero, a timer and a target score', sticker: '🎮' },
  { id: 'me', emoji: '🌟', label: 'All About Me', blurb: '3 things you love (no secrets!)', sticker: '🌟' },
];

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
  }
  return {
    ...p,
    title: or(p.title, `My ${templateOf(p.template).label}`),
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
};

/**
 * Full standalone HTML page for a project. Escape-safe: kid strings are HTML-escaped in markup
 * and only reach the page script as safe JSON (then written with textContent).
 */
export function renderProjectHtml(
  input: W2ProjectData,
  opts: { slug?: string; version?: number; likesUrl?: string; manifestUrl?: string; likes?: number } = {},
): string {
  const p = sanitizeProject(input);
  const th = themeOf(p.theme);
  const accent = p.customColor || th.accent;
  const font = fontOf(p.font).css;
  const title = p.title || `My ${templateOf(p.template).label}`;
  const version = Math.max(1, Math.floor(Number(opts.version) || 1));
  const data = {
    t: p.template,
    c: p.content,
    m: p.maker,
    slug: opts.slug || '',
    likes: Math.max(0, Math.floor(Number(opts.likes) || 0)),
    likesUrl: opts.likesUrl || '',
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
@keyframes fall{to{top:105vh;transform:rotate(720deg)}}`;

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
