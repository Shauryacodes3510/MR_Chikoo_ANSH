import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Search, X } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import type { W2SpotProblemsConfig } from '../../../features/world2/w2Types';
import { W2LevelTag } from './W2Parts';

/**
 * World 2 "Spot the problems" screen (screen type `w2_spot_problems`).
 * A bad app design runs in a sandboxed phone; tap the parts that are wrong.
 * The page tells us what was tapped with postMessage (no same-origin access).
 */

const PHONE_W = 220;
const PHONE_H = 292;

/** Runs inside the iframe: reports taps, and draws marks when the parent asks. */
const SPOT_SCRIPT = `
(function(){
  function find(id){
    var all=document.querySelectorAll('[data-problem]');
    for(var i=0;i<all.length;i++){ if(all[i].getAttribute('data-problem')===id) return all[i]; }
    return null;
  }
  function mark(id, missed){
    var el=find(id); if(!el||el.getAttribute('data-w2-marked')) return;
    el.setAttribute('data-w2-marked','1');
    el.classList.add(missed?'w2-missed':'w2-found');
    var r=el.getBoundingClientRect();
    var b=document.createElement('span');
    b.className='w2-badge'+(missed?' w2-badge-miss':'');
    b.textContent=missed?'!':'\\u2713';
    b.style.left=Math.max(2,Math.min(window.innerWidth-22,r.right+window.scrollX-12))+'px';
    b.style.top=Math.max(2,r.top+window.scrollY-8)+'px';
    document.body.appendChild(b);
  }
  document.addEventListener('click',function(e){
    e.preventDefault(); e.stopPropagation();
    var t=e.target&&e.target.closest?e.target.closest('[data-problem]'):null;
    parent.postMessage({type:'w2-spot',id:t?t.getAttribute('data-problem'):null,x:e.clientX,y:e.clientY},'*');
  },true);
  window.addEventListener('message',function(e){
    var d=e.data; if(!d||d.type!=='w2-mark'||!d.ids) return;
    for(var i=0;i<d.ids.length;i++) mark(d.ids[i], !!d.missed);
  });
})();`;

const MARK_CSS = `
.w2-found{outline:3px dashed #ef4444 !important;outline-offset:2px}
.w2-missed{outline:3px dashed #f59e0b !important;outline-offset:2px}
.w2-badge{position:absolute;z-index:9999;width:20px;height:20px;border-radius:50%;background:#ef4444;color:#fff;font:bold 13px/20px sans-serif;text-align:center;box-shadow:0 2px 6px rgba(0,0,0,.35);pointer-events:none;animation:w2pop .35s ease-out}
.w2-badge-miss{background:#f59e0b}
@keyframes w2pop{from{transform:scale(0)}70%{transform:scale(1.3)}to{transform:scale(1)}}
*{-webkit-tap-highlight-color:transparent}
body{cursor:pointer}`;

function buildDoc(html: string, css: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><style>${MARK_CSS}</style></head><body>${html}<script>${SPOT_SCRIPT}</script></body></html>`;
}

export default function W2SpotProblems({ config, isChecked, onSelect }: {
  config?: W2SpotProblemsConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const problems = config?.problems || [];
  const maxMisses = Math.max(0, config?.maxMisses ?? 3);
  const doc = useMemo(() => buildDoc(config?.html || '', config?.css || ''), [config?.html, config?.css]);

  const [found, setFound] = useState<string[]>([]);
  const [misses, setMisses] = useState(0);
  const [flash, setFlash] = useState<{ x: number; y: number; k: number } | null>(null);
  const [result, setResult] = useState<'pass' | 'fail' | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const state = useRef({ found: [] as string[], misses: 0, over: false, isChecked });
  const timers = useRef<number[]>([]);
  state.current.isChecked = isChecked;
  const selectRef = useRef(onSelect);
  selectRef.current = onSelect;

  const post = (ids: string[], missed = false) => {
    frameRef.current?.contentWindow?.postMessage({ type: 'w2-mark', ids, missed }, '*');
  };

  useEffect(() => {
    const onMsg = (e: MessageEvent) => {
      const win = frameRef.current?.contentWindow;
      if (!win || e.source !== win) return;
      const d = e.data as { type?: string; id?: string | null; x?: number; y?: number };
      if (!d || d.type !== 'w2-spot') return;
      const s = state.current;
      if (s.over || s.isChecked) return;
      const hit = d.id ? problems.find(p => p.id === d.id) : undefined;
      if (hit) {
        if (s.found.includes(hit.id)) return;
        s.found = [...s.found, hit.id];
        setFound(s.found);
        post([hit.id]);
        if (s.found.length >= problems.length) {
          s.over = true;
          soundManager.play('cheer');
          haptic('complete');
          confetti({ particleCount: 110, spread: 85, origin: { y: 0.55 } });
          setResult('pass');
          selectRef.current(true);
        } else {
          soundManager.play('correct');
          haptic('correct');
        }
        return;
      }
      s.misses += 1;
      setMisses(s.misses);
      soundManager.play('incorrect');
      haptic('wrong');
      const k = Date.now();
      setFlash({ x: d.x ?? PHONE_W / 2, y: d.y ?? PHONE_H / 2, k });
      timers.current.push(window.setTimeout(() => setFlash(f => (f && f.k === k ? null : f)), 650));
      if (s.misses > maxMisses) {
        s.over = true;
        post(problems.filter(p => !s.found.includes(p.id)).map(p => p.id), true);
        setResult('fail');
        selectRef.current(false);
      }
    };
    window.addEventListener('message', onMsg);
    return () => window.removeEventListener('message', onMsg);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problems, maxMisses]);

  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  // If the page reloads, draw the marks again.
  const onLoad = () => {
    const s = state.current;
    if (s.found.length) post(s.found);
    if (result === 'fail') post(problems.filter(p => !s.found.includes(p.id)).map(p => p.id), true);
  };

  const missesLeft = Math.max(0, maxMisses + 1 - misses);

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      <div className="mb-2 flex items-center justify-between gap-2 px-1">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-600 px-3 py-1 text-[12.5px] font-black text-white shadow">
          <Search className="h-3.5 w-3.5" /> {found.length} / {problems.length} found
        </span>
        <span className="flex items-center gap-1" aria-label={`${missesLeft} taps left`}>
          {Array.from({ length: maxMisses + 1 }, (_, i) => (
            <span key={i} className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-black ${i < misses ? 'bg-rose-500 text-white' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'}`}>
              ✕
            </span>
          ))}
        </span>
      </div>

      <div className="relative mx-auto rounded-[28px] bg-slate-900 p-[7px] shadow-xl" style={{ width: PHONE_W + 14 }}>
        <div className="absolute left-1/2 top-[3px] h-[4px] w-10 -translate-x-1/2 rounded-full bg-slate-700" />
        <div
          className="relative overflow-hidden rounded-[22px] bg-white"
          style={{ width: PHONE_W, height: PHONE_H, boxShadow: result === 'pass' ? '0 0 0 3px #22c55e' : result === 'fail' ? '0 0 0 3px #f59e0b' : undefined }}
        >
          <iframe
            ref={frameRef}
            title="App design"
            srcDoc={doc}
            sandbox="allow-scripts"
            onLoad={onLoad}
            className="block border-0"
            style={{ width: PHONE_W, height: PHONE_H, pointerEvents: isChecked || result ? 'none' : 'auto' }}
          />
          <AnimatePresence>
            {flash && (
              <motion.div
                key={flash.k}
                initial={{ scale: 0.3, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.4, opacity: 0 }}
                className="pointer-events-none absolute flex h-8 w-8 items-center justify-center rounded-full bg-rose-500 text-white shadow-lg"
                style={{ left: flash.x - 16, top: flash.y - 16 }}
              >
                <X className="h-5 w-5" strokeWidth={3} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <ul className="mt-2.5 space-y-1.5">
        {problems.map((p, i) => {
          const isFound = found.includes(p.id);
          const shown = isFound || result === 'fail';
          return (
            <motion.li
              key={p.id}
              layout
              className={`flex items-start gap-2 rounded-xl border px-2.5 py-1.5 text-[12px] leading-snug ${
                isFound
                  ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950/40'
                  : shown
                  ? 'border-amber-300 bg-amber-50 dark:border-amber-700 dark:bg-amber-950/40'
                  : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'
              }`}
            >
              <span
                className={`mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-black ${
                  isFound ? 'bg-emerald-500 text-white' : shown ? 'bg-amber-500 text-white' : 'bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400'
                }`}
              >
                {isFound ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : shown ? '!' : i + 1}
              </span>
              {shown ? (
                <span className="text-slate-700 dark:text-slate-200">
                  <b>{p.label}</b> <span className="text-slate-500 dark:text-slate-400">— {p.fix}</span>
                </span>
              ) : (
                <span className="font-bold text-slate-500 dark:text-slate-400">🔎 Find: <b className="text-slate-700 dark:text-slate-200">{p.label}</b></span>
              )}
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
