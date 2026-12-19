import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles, Trophy, Zap } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { colorOf, topicOf, type W2Color, type W2Topic, type W2Vibe } from '../../../features/world2/pageKit';
import type { PromptPartKey, W2PromptLadderConfig } from '../../../features/world2/w2Types';
import { W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "Prompt ladder" screen (screen type `w2_prompt_ladder`, config key `promptLadder`).
 *
 * The kid builds a builder prompt one part at a time: Goal -> Audience -> Style -> Content -> Rules.
 * Each GOOD part is added to the prompt bar (in its own colour) and the live page next to it
 * gets visibly better. A weak pick shakes amber and (outside hard mode) says why.
 */

interface Props {
  config?: W2PromptLadderConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}

const PART_STYLE: Record<PromptPartKey, { label: string; hex: string; seg: string; pill: string }> = {
  goal: { label: 'Goal', hex: '#8b5cf6', seg: 'bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-200', pill: 'bg-violet-500 text-white' },
  audience: { label: 'Who', hex: '#0ea5e9', seg: 'bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-200', pill: 'bg-sky-500 text-white' },
  style: { label: 'Style', hex: '#ec4899', seg: 'bg-pink-100 text-pink-800 dark:bg-pink-500/20 dark:text-pink-200', pill: 'bg-pink-500 text-white' },
  content: { label: 'Content', hex: '#14b8a6', seg: 'bg-teal-100 text-teal-800 dark:bg-teal-500/20 dark:text-teal-200', pill: 'bg-teal-500 text-white' },
  rules: { label: 'Rules', hex: '#f97316', seg: 'bg-orange-100 text-orange-800 dark:bg-orange-500/20 dark:text-orange-200', pill: 'bg-orange-500 text-white' },
};

const FACTS: Record<W2Topic, string[]> = {
  pet: ['🦴 Eats: mangoes & biscuits', '😴 Naps: 14 hours a day', '🎾 Best toy: squeaky ball'],
  cricket: ['📅 Every evening, 5 pm', '📍 Behind Building C', '🏆 12 wins this year'],
  space: ['🪐 Mars is very far away', '⏱️ Trip time: 7 months', '👩‍🚀 Crew: 4 brave kids'],
  food: ['☕ Masala chai ₹20', '🍔 Vada pav ₹15', '🥟 Samosa ₹12'],
};

function styleCss(vibe: W2Vibe, hex: string, soft: string): string {
  if (vibe === 'cool') {
    return `body{background:#0b1020;color:#e2e8f0;font-family:'Courier New',monospace}
header{background:transparent;border-bottom:2px solid ${hex};text-transform:uppercase;letter-spacing:1px}
h1{color:${hex};font-size:19px;text-shadow:0 0 12px ${hex}}
.hero{filter:drop-shadow(0 0 14px ${hex})}
p{color:#94a3b8}.hi{color:#fff}
li{background:#111a33;color:#cbd5e1;border-left:3px solid ${hex}}
button{background:transparent;color:${hex};border:2px solid ${hex};font-weight:bold;box-shadow:0 0 12px ${hex}}
#out{color:#fff}`;
  }
  if (vibe === 'calm') {
    return `body{background:#fbf8f3;color:#3f3a36;font-family:Georgia,serif}
header{background:transparent}
h1{color:${hex};font-size:21px;font-weight:normal}
.hero{width:76px;height:76px;line-height:76px;margin:8px auto 0;border-radius:50%;background:${soft}}
p{color:#6b625b}.hi{color:${hex}}
li{background:#fff;color:#3f3a36;border:1px solid ${soft}}
button{background:#fff;color:${hex};border:1px solid ${hex};border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.06)}
#out{color:${hex}}`;
  }
  return `body{background:${soft};color:#1e293b;font-family:'Comic Sans MS','Chalkboard SE',cursive}
header{background:${hex};border-radius:0 0 24px 24px}
h1{color:#fff;font-size:21px}
.hero{display:inline-block;animation:wob 1.6s ease-in-out infinite}
@keyframes wob{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg) scale(1.08)}}
p{color:#1e293b}.hi{color:${hex}}
li{background:#fff;color:#1e293b;border-left:4px solid ${hex}}
button{background:${hex};color:#fff;border:none;border-radius:999px;font-weight:bold;box-shadow:0 4px 0 rgba(0,0,0,.2)}
#out{color:${hex}}`;
}

/** The practice page, better with every good prompt part the kid has added. */
function ladderDoc(done: Set<PromptPartKey>, topic: W2Topic, color: W2Color, vibe: W2Vibe): string {
  const t = topicOf(topic);
  const col = colorOf(color);
  const g = done.has('goal');
  const a = done.has('audience');
  const s = done.has('style');
  const c = done.has('content');
  const r = done.has('rules');

  const base = `body{margin:0;font-family:Arial,sans-serif;background:#f1f5f9;color:#64748b;text-align:center}
header{padding:10px;background:#cbd5e1}h1{margin:0;font-size:15px;color:#334155}
main{padding:2px 6px}.hero{font-size:46px;margin:8px 0 0}
p{font-size:10px;margin:6px 4px;line-height:1.3}
ul{list-style:none;padding:0;margin:6px 4px;text-align:left}
li{font-size:11px;padding:5px 8px;margin:4px 0;background:#e2e8f0;border-radius:6px}
button{font:inherit;font-size:11px;padding:4px 8px;border:1px solid #94a3b8;background:#e2e8f0;color:#334155;margin-top:4px}
#out{font-weight:bold}`;
  const aud = a ? `p{font-size:14px;color:#334155;line-height:1.35}.hi{font-weight:bold;font-size:15px;margin:4px}` : '';
  const sty = s ? styleCss(vibe, col.hex, col.soft) : '';
  const rules = r
    ? `main{padding:2px 14px 14px}button{display:block;width:100%;min-height:50px;font-size:16px;margin:10px 0 2px;border-radius:16px;cursor:pointer}
button:active{transform:translateY(3px)}li{font-size:12.5px}
.ok{display:inline-block;margin:6px auto 0;font:bold 11px Arial,sans-serif;color:#15803d;background:#dcfce7;border-radius:999px;padding:3px 10px}
.pop{position:fixed;font-size:26px;pointer-events:none;animation:up .9s ease-out forwards}
@keyframes up{from{opacity:1;transform:translateY(0) scale(1)}to{opacity:0;transform:translateY(-90px) scale(1.6)}}
.bump{animation:bump .3s}@keyframes bump{50%{transform:scale(1.35)}}`
    : '';

  const lorem = 'Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.';
  const body = `<header><h1>${g ? t.title : 'My Page'}</h1></header>
${r ? '<div class="ok">✓ Works on phones</div>' : ''}
<main>${g ? `<div class="hero">${t.emoji}</div>` : ''}
${a ? '<p class="hi">Hey friends! 👋</p>' : ''}
<p>${a ? t.line : lorem}</p>
${c ? `<ul>${FACTS[topic].map(f => `<li>${f}</li>`).join('')}</ul>` : ''}
<button id="b">${c ? t.button : 'Click'}</button>
${c ? `<p id="out">${t.counterLabel}: 0</p>` : ''}</main>`;
  const js = r
    ? `<script>
var n=0,b=document.getElementById('b'),o=document.getElementById('out');
b.onclick=function(e){n+=${t.step};if(o){o.textContent='${t.counterLabel}: '+n;o.classList.remove('bump');void o.offsetWidth;o.classList.add('bump');}
var s=document.createElement('span');s.className='pop';s.textContent='${t.pop}';s.style.left=(e.clientX-12)+'px';s.style.top=(e.clientY-20)+'px';document.body.appendChild(s);setTimeout(function(){s.remove()},900);};
</script>`
    : '';
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${base}${aud}${sty}${rules}</style></head><body>${body}${js}</body></html>`;
}

function shuffle<T>(arr: T[]): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Status = 'play' | 'won' | 'lost';

export default function W2PromptLadder({ config, isChecked, onSelect }: Props) {
  const parts = config?.parts ?? [];
  const hard = !!config?.hard;
  const maxMisses = config?.maxMisses ?? (hard ? 2 : Infinity);
  const topic: W2Topic = config?.topic || 'pet';
  const color: W2Color = config?.color || 'blue';
  const vibe: W2Vibe = config?.vibe || 'fun';
  const accent = colorOf(color).hex;

  // Option order is fixed once per mount (shuffled in hard mode).
  const orders = useMemo(() => parts.map(p => (hard ? shuffle(p.options) : p.options)), [config]); // eslint-disable-line react-hooks/exhaustive-deps

  const [step, setStep] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const [tried, setTried] = useState<Set<number>>(new Set());
  const [shakes, setShakes] = useState<Record<number, number>>({});
  const [why, setWhy] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [status, setStatus] = useState<Status>('play');
  const finished = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);
  const later = (fn: () => void, ms: number) => { timers.current.push(window.setTimeout(fn, ms)); };

  const doneKeys = useMemo(() => {
    const upto = status === 'lost' ? parts.length : step;
    return new Set(parts.slice(0, upto).map(p => p.key));
  }, [parts, step, status]);
  const doc = useMemo(() => ladderDoc(doneKeys, topic, color, vibe), [doneKeys, topic, color, vibe]);
  const power = parts.length ? Math.round((Math.min(step, parts.length) / parts.length) * 100) : 0;

  const finish = (ok: boolean) => {
    if (finished.current) return;
    finished.current = true;
    onSelect(ok);
  };

  const pick = (optIdx: number) => {
    if (isChecked || status !== 'play' || finished.current) return;
    const part = parts[step];
    const opt = orders[step]?.[optIdx];
    if (!part || !opt || tried.has(optIdx)) return;

    if (opt.good) {
      const last = step + 1 >= parts.length;
      soundManager.play(last ? 'cheer' : 'correct');
      haptic(last ? 'complete' : 'correct');
      setPicks(p => [...p, opt.text]);
      setWhy(null);
      setTried(new Set());
      setStep(step + 1);
      if (last) {
        setStatus('won');
        later(() => confetti({ particleCount: 110, spread: 85, origin: { y: 0.6 } }), 250);
        finish(true);
      }
      return;
    }

    soundManager.play('incorrect');
    haptic('wrong');
    setShakes(s => ({ ...s, [optIdx]: (s[optIdx] || 0) + 1 }));
    setTried(s => new Set(s).add(optIdx));
    setWhy(hard ? null : opt.why || 'Too vague! The AI would have to guess.');
    const m = misses + 1;
    setMisses(m);
    if (m > maxMisses) {
      setStatus('lost');
      finish(false);
    }
  };

  const part = parts[step];
  const goodPick = status === 'lost' && part ? part.options.find(o => o.good)?.text : undefined;
  const missLeft = Number.isFinite(maxMisses) ? Math.max(0, maxMisses - misses) : null;

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      {/* The prompt grows one coloured part at a time. */}
      <div className="mb-2.5 rounded-2xl border border-slate-200 bg-white px-2.5 py-2 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <div className="flex items-start gap-1.5">
          <Sparkles className="mt-1 h-3.5 w-3.5 shrink-0 text-violet-500" />
          <div className="flex min-h-[26px] flex-1 flex-wrap items-center gap-1">
            <span className="text-[12px] font-bold text-slate-500 dark:text-slate-400">Make me a page:</span>
            <AnimatePresence initial={false}>
              {picks.map((txt, i) => {
                const st = PART_STYLE[parts[i]?.key || 'goal'];
                return (
                  <motion.span
                    key={i}
                    initial={{ opacity: 0, scale: 0.7, y: 6 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    className={`inline-flex items-baseline gap-1 rounded-md px-1.5 py-0.5 text-[12px] font-bold leading-snug ${st.seg}`}
                  >
                    <span className="text-[8px] font-black uppercase tracking-wider opacity-70">{st.label}</span>
                    {txt}
                  </motion.span>
                );
              })}
              {status === 'lost' &&
                parts.slice(step).map((p, i) => {
                  const st = PART_STYLE[p.key];
                  return (
                    <motion.span
                      key={`r${i}`}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className={`inline-flex items-baseline gap-1 rounded-md border border-dashed border-current px-1.5 py-0.5 text-[12px] font-bold leading-snug opacity-80 ${st.seg}`}
                    >
                      <span className="text-[8px] font-black uppercase tracking-wider opacity-70">{st.label}</span>
                      {p.options.find(o => o.good)?.text}
                    </motion.span>
                  );
                })}
            </AnimatePresence>
            {status === 'play' && part && (
              <span className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-1.5 py-0.5 text-[11px] font-bold text-slate-400 dark:border-slate-600">
                {PART_STYLE[part.key].label}?
                <span className="inline-block h-3 w-[2px] animate-pulse bg-violet-500" />
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-start gap-2.5">
        {/* Live page + prompt power */}
        <div className="shrink-0" style={{ width: 150 }}>
          <motion.div key={step} initial={{ scale: 0.96, opacity: 0.6 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.35 }}>
            <W2Phone
              className=""
              doc={doc}
              width={136}
              height={214}
              scale={0.6}
              interactive={status !== 'play' || doneKeys.has('rules')}
              glow={status === 'won' ? accent : undefined}
            />
          </motion.div>
          <div className="mt-2 px-0.5">
            <div className="mb-1 flex items-center justify-between text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span className="flex items-center gap-0.5"><Zap className="h-3 w-3 text-amber-400" />Prompt power</span>
              <span className="text-slate-700 dark:text-slate-100">{power}%</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <motion.div
                className="h-full rounded-full"
                style={{ background: 'linear-gradient(90deg,#f59e0b,#22c55e)' }}
                initial={false}
                animate={{ width: `${power}%` }}
                transition={{ type: 'spring', stiffness: 120, damping: 18 }}
              />
            </div>
          </div>
        </div>

        {/* Current part */}
        <div className="min-w-0 flex-1">
          <AnimatePresence mode="wait">
            {status === 'won' ? (
              <motion.div key="won" initial={{ opacity: 0, scale: 0.85 }} animate={{ opacity: 1, scale: 1 }} className="flex flex-col items-center pt-6 text-center">
                <motion.div animate={{ rotate: [0, -10, 10, 0] }} transition={{ duration: 0.6, delay: 0.2 }}>
                  <Trophy className="h-12 w-12 text-amber-400" />
                </motion.div>
                <p className="mt-1 text-xl font-black text-slate-800 dark:text-white">Pro prompt!</p>
                <p className="mt-1 text-[12.5px] font-bold leading-snug text-slate-500 dark:text-slate-300">
                  All {parts.length} parts. Clear prompt = great page. Tap the button on your page 👈
                </p>
              </motion.div>
            ) : part ? (
              <motion.div key={`s${step}`} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -14 }}>
                <div className="mb-1.5 flex items-center gap-1.5">
                  <span className={`rounded-md px-1.5 py-0.5 text-[10px] font-black uppercase tracking-wider ${PART_STYLE[part.key].pill}`}>
                    {step + 1}/{parts.length}
                  </span>
                  <span className="truncate text-[12.5px] font-black text-slate-700 dark:text-slate-100">{part.label}</span>
                </div>
                <div className="space-y-1.5">
                  {orders[step].map((o, i) => {
                    const isTried = tried.has(i);
                    const isAnswer = status === 'lost' && o.good;
                    return (
                      <motion.button
                        key={`${i}-${shakes[i] || 0}`}
                        type="button"
                        onClick={() => pick(i)}
                        disabled={isChecked || status !== 'play' || isTried}
                        animate={shakes[i] && isTried ? { x: [0, -8, 8, -6, 6, 0] } : { x: 0 }}
                        transition={{ duration: 0.4 }}
                        whileTap={status === 'play' && !isTried ? { scale: 0.96 } : undefined}
                        className={`block min-h-[38px] w-full rounded-xl border-2 px-2.5 py-1.5 text-left text-[12.5px] font-bold leading-snug transition-colors ${
                          isAnswer
                            ? 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-200'
                            : isTried
                            ? 'border-amber-400 bg-amber-50 text-amber-700 opacity-70 dark:bg-amber-500/15 dark:text-amber-200'
                            : 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]'
                        }`}
                      >
                        {o.text}
                      </motion.button>
                    );
                  })}
                </div>
                <AnimatePresence>
                  {status === 'lost' ? (
                    <motion.p key="lost" initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} className="mt-2 text-[12px] font-extrabold leading-snug text-rose-500">
                      Out of tries! The pro pick was “{goodPick}”. See the full pro prompt above.
                    </motion.p>
                  ) : why ? (
                    <motion.p key={why} initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 rounded-lg bg-amber-100 px-2 py-1.5 text-[12px] font-bold leading-snug text-amber-800 dark:bg-amber-500/15 dark:text-amber-200">
                      🤔 {why}
                    </motion.p>
                  ) : hard && misses > 0 && missLeft !== null ? (
                    <motion.p key="hm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 text-[12px] font-extrabold text-amber-500">
                      Weak part! {missLeft} {missLeft === 1 ? 'miss' : 'misses'} left.
                    </motion.p>
                  ) : null}
                </AnimatePresence>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
