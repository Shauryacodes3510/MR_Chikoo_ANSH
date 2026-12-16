/**
 * World 2 "practice builder" pages: every page a kid can "build" in a lesson.
 * 4 topics x 3 vibes x 5 colours = 60 looks, all made here, offline, at no AI cost.
 * Kids never see words like "template": to them, the AI built their page.
 *
 * A page has three layers, the same three the lesson teaches:
 *   HTML = what is on the page, CSS = how it looks, JS = what it does.
 * `buildPageDoc(choice, stage)` returns the page with only the layers up to `stage`,
 * so a screen can show a page growing from plain HTML -> styled -> working.
 */

export type W2Topic = 'pet' | 'cricket' | 'space' | 'food';
export type W2Vibe = 'fun' | 'cool' | 'calm';
export type W2Color = 'blue' | 'pink' | 'green' | 'orange' | 'purple';
export type W2Stage = 'html' | 'css' | 'js';

export interface W2Choice {
  topic: W2Topic;
  color: W2Color;
  vibe: W2Vibe;
}

export const W2_TOPICS: { id: W2Topic; label: string; emoji: string }[] = [
  { id: 'pet', label: 'Pet', emoji: '🐶' },
  { id: 'cricket', label: 'Cricket', emoji: '🏏' },
  { id: 'space', label: 'Space', emoji: '🚀' },
  { id: 'food', label: 'Cafe', emoji: '☕' },
];

export const W2_COLORS: { id: W2Color; label: string; hex: string; soft: string }[] = [
  { id: 'blue', label: 'Blue', hex: '#2563eb', soft: '#dbeafe' },
  { id: 'pink', label: 'Pink', hex: '#db2777', soft: '#fce7f3' },
  { id: 'green', label: 'Green', hex: '#16a34a', soft: '#dcfce7' },
  { id: 'orange', label: 'Orange', hex: '#ea580c', soft: '#ffedd5' },
  { id: 'purple', label: 'Purple', hex: '#7c3aed', soft: '#ede9fe' },
];

export const W2_VIBES: { id: W2Vibe; label: string; emoji: string }[] = [
  { id: 'fun', label: 'Fun', emoji: '🎉' },
  { id: 'cool', label: 'Cool', emoji: '😎' },
  { id: 'calm', label: 'Calm', emoji: '🌿' },
];

interface TopicContent {
  emoji: string;
  title: string;
  line: string;
  button: string;
  counterLabel: string;
  /** How much one tap adds. */
  step: number;
  /** Little emoji that pops out of the button on a tap. */
  pop: string;
  /** Short name used in the code lines (the variable the JS changes). */
  varName: string;
}

const TOPICS: Record<W2Topic, TopicContent> = {
  pet: {
    emoji: '🐶', title: 'Meet Bruno', line: 'My golden puppy. Loves mangoes and long naps.',
    button: 'Give a treat 🦴', counterLabel: 'Treats', step: 1, pop: '🦴', varName: 'treats',
  },
  cricket: {
    emoji: '🏏', title: 'Gully Cricket Club', line: 'Every evening, 5 pm, behind Building C.',
    button: 'Hit a SIX!', counterLabel: 'Score', step: 6, pop: '🏏', varName: 'score',
  },
  space: {
    emoji: '🚀', title: 'Mission Mars', line: 'Next stop: the red planet. Ready, crew?',
    button: 'Add fuel ⛽', counterLabel: 'Fuel', step: 10, pop: '🔥', varName: 'fuel',
  },
  food: {
    emoji: '☕', title: "Chikoo's Chai Cafe", line: 'Masala chai ₹20 · Vada pav ₹15 · Samosa ₹12',
    button: 'Add to cart 🛒', counterLabel: 'Cart', step: 1, pop: '🛒', varName: 'cart',
  },
};

export function colorOf(id: W2Color) {
  return W2_COLORS.find(c => c.id === id) || W2_COLORS[0];
}

export function topicOf(id: W2Topic) {
  return TOPICS[id] || TOPICS.pet;
}

export function sameChoice(a: W2Choice | null | undefined, b: W2Choice | null | undefined): boolean {
  return !!a && !!b && a.topic === b.topic && a.color === b.color && a.vibe === b.vibe;
}

/** The prompt sentence the kid "wrote" by picking choices. */
export function promptFor(c: Partial<W2Choice>): string {
  const vibe = c.vibe ? `${c.vibe} ` : '';
  const topic = c.topic ? `${({ pet: 'pet', cricket: 'cricket club', space: 'space mission', food: 'cafe' } as const)[c.topic]} ` : '';
  const color = c.color ? ` in ${c.color}` : '';
  return `Make me a ${vibe}${topic}page${color}`.replace(/\s+/g, ' ').trim();
}

function vibeCss(vibe: W2Vibe, hex: string, soft: string): string {
  if (vibe === 'cool') {
    return `
body{margin:0;background:#0b1020;color:#e2e8f0;font-family:'Courier New',monospace;text-align:center}
header{padding:18px 12px;border-bottom:2px solid ${hex};text-transform:uppercase;letter-spacing:2px}
h1{margin:0;font-size:20px;color:${hex};text-shadow:0 0 12px ${hex}}
.hero{font-size:64px;margin:18px 0 6px;filter:drop-shadow(0 0 14px ${hex})}
p{padding:0 16px;font-size:13px;color:#94a3b8}
button{background:transparent;color:${hex};border:2px solid ${hex};padding:10px 18px;font:inherit;font-weight:bold;text-transform:uppercase;box-shadow:0 0 14px ${hex};cursor:pointer}
#out{font-size:18px;color:#fff;font-weight:bold}`;
  }
  if (vibe === 'calm') {
    return `
body{margin:0;background:#fbf8f3;color:#3f3a36;font-family:Georgia,serif;text-align:center}
header{padding:22px 12px 8px}
h1{margin:0;font-size:22px;font-weight:normal;color:${hex}}
.hero{font-size:54px;margin:16px auto 8px;width:96px;height:96px;line-height:96px;border-radius:50%;background:${soft}}
p{padding:0 22px;font-size:13px;line-height:1.6;color:#6b625b}
button{background:#fff;color:${hex};border:1px solid ${hex};padding:10px 20px;border-radius:999px;font:inherit;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.06)}
#out{font-size:15px;color:${hex}}`;
  }
  return `
body{margin:0;background:${soft};color:#1e293b;font-family:'Comic Sans MS','Chalkboard SE',cursive;text-align:center}
header{background:${hex};color:#fff;padding:16px 12px;border-radius:0 0 26px 26px}
h1{margin:0;font-size:22px}
.hero{font-size:68px;margin:14px 0 4px;display:inline-block;animation:wob 1.6s ease-in-out infinite}
@keyframes wob{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg) scale(1.08)}}
p{padding:0 16px;font-size:14px}
button{background:${hex};color:#fff;border:none;padding:12px 20px;border-radius:999px;font:inherit;font-size:15px;font-weight:bold;box-shadow:0 5px 0 rgba(0,0,0,.2);cursor:pointer}
button:active{transform:translateY(3px);box-shadow:0 2px 0 rgba(0,0,0,.2)}
#out{font-size:18px;font-weight:bold;color:${hex}}`;
}

const POP_CSS = `.pop{position:fixed;font-size:26px;pointer-events:none;animation:up .9s ease-out forwards}
@keyframes up{from{opacity:1;transform:translateY(0) scale(1)}to{opacity:0;transform:translateY(-90px) scale(1.6)}}
.bump{animation:bump .3s}@keyframes bump{50%{transform:scale(1.35)}}`;

/** A full HTML document for the iframe, with layers up to `stage`. */
export function buildPageDoc(choice: W2Choice, stage: W2Stage = 'js'): string {
  const t = topicOf(choice.topic);
  const col = colorOf(choice.color);
  const withCss = stage === 'css' || stage === 'js';
  const withJs = stage === 'js';
  const css = withCss ? `<style>${vibeCss(choice.vibe, col.hex, col.soft)}${POP_CSS}</style>` : '';
  const js = withJs
    ? `<script>
var n=0,b=document.getElementById('b'),o=document.getElementById('out');
b.onclick=function(e){n+=${t.step};o.textContent='${t.counterLabel}: '+n;o.classList.remove('bump');void o.offsetWidth;o.classList.add('bump');
var s=document.createElement('span');s.className='pop';s.textContent='${t.pop}';s.style.left=(e.clientX-12)+'px';s.style.top=(e.clientY-20)+'px';document.body.appendChild(s);setTimeout(function(){s.remove()},900);};
</script>`
    : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${css}</head><body>
<header><h1>${t.title}</h1></header>
<main><div class="hero">${t.emoji}</div><p>${t.line}</p><button id="b">${t.button}</button><p id="out">${t.counterLabel}: 0</p></main>
${js}</body></html>`;
}

export type W2CodeKind = 'html' | 'css' | 'js';
export interface W2CodeLine {
  kind: W2CodeKind;
  code: string;
}

/** The few lines of "code" shown typing out for a page (what the AI wrote). */
export function codeLinesFor(choice: W2Choice): W2CodeLine[] {
  const t = topicOf(choice.topic);
  const col = colorOf(choice.color);
  const font = choice.vibe === 'cool' ? 'monospace' : choice.vibe === 'calm' ? 'Georgia' : 'Comic Sans';
  const bg = choice.vibe === 'cool' ? '#0b1020' : choice.vibe === 'calm' ? '#fbf8f3' : col.soft;
  return [
    { kind: 'html', code: `<h1>${t.title}</h1>` },
    { kind: 'html', code: `<button>${t.button}</button>` },
    { kind: 'css', code: `h1 { color: ${col.label.toLowerCase()}; }` },
    { kind: 'css', code: `body { font: ${font}; background: ${bg}; }` },
    { kind: 'js', code: `button.onclick = () => ${t.varName} += ${t.step};` },
  ];
}

const LAST_BUILD_KEY = 'w2_last_build';

export function saveLastBuild(c: W2Choice) {
  try { sessionStorage.setItem(LAST_BUILD_KEY, JSON.stringify(c)); } catch { /* ignore */ }
}

export function loadLastBuild(): W2Choice | null {
  try {
    const raw = sessionStorage.getItem(LAST_BUILD_KEY);
    if (!raw) return null;
    const c = JSON.parse(raw);
    if (TOPICS[c?.topic as W2Topic] && W2_COLORS.some(x => x.id === c?.color) && W2_VIBES.some(x => x.id === c?.vibe)) return c;
  } catch { /* ignore */ }
  return null;
}
