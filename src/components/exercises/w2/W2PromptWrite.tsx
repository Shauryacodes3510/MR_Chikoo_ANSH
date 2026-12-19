import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { supabase } from '../../../lib/supabase';
import { W2LevelTag } from './W2Parts';

/**
 * World 2 "write your own prompt" screen (type `w2_prompt_write`, config key `promptWrite`).
 * The kid types a builder prompt; "Rate my prompt" asks the AI (/api/w2/rate-prompt), which decides
 * which of the 5 parts are there and gives 1-5 stars + a tip. No word lists: only the AI judges.
 * If the AI can't be reached, the kid checks their own prompt (taps the parts they wrote).
 * Passes when the kid keeps a rated prompt, gets 5 stars, or after 3 ratings.
 */
export interface W2PromptWriteConfig {
  levelTag?: string;
  placeholder?: string;
}

type PartKey = 'goal' | 'audience' | 'style' | 'content' | 'rules';

const PARTS: { key: PartKey; emoji: string; label: string; ask: string; tip: string }[] = [
  { key: 'goal', emoji: '🎯', label: 'Goal', ask: 'Did you say WHAT it is?', tip: 'Say WHAT you want, like "a page for my cricket club".' },
  { key: 'audience', emoji: '👥', label: 'Who', ask: 'Did you say WHO it is for?', tip: 'Say WHO it is for, like "for kids aged 10 to 14".' },
  { key: 'style', emoji: '🎨', label: 'Look', ask: 'Did you say how it LOOKS?', tip: 'Say how it LOOKS, like "bright green and fun".' },
  { key: 'content', emoji: '📋', label: 'What\'s on it', ask: 'Did you say what goes ON it?', tip: 'Say what goes ON it, like "match times and a Join button".' },
  { key: 'rules', emoji: '✅', label: 'Must-have', ask: 'Did you add a MUST-HAVE?', tip: 'Add a MUST-HAVE, like "must work on phones".' },
];

interface Rating { stars: number; parts: Record<PartKey, boolean>; praise: string; tip: string; source: 'ai' | 'local' }

const PRAISE = ['Good start!', 'Nice, keep going!', 'Getting clear!', 'Great prompt!', 'Pro prompt! 🏆'];

function rateFromParts(parts: Record<PartKey, boolean>): Rating {
  const n = PARTS.filter(p => parts[p.key]).length;
  const stars = Math.max(1, n);
  const missing = PARTS.find(p => !parts[p.key]);
  return { stars, parts, praise: PRAISE[stars - 1], tip: missing ? missing.tip : 'All 5 parts! The AI knows exactly what to build.', source: 'local' };
}

const NONE: Record<PartKey, boolean> = { goal: false, audience: false, style: false, content: false, rules: false };

async function rateWithAi(text: string): Promise<Rating | null> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    try {
      const { data } = await supabase.auth.getSession();
      if (data?.session?.access_token) headers.Authorization = `Bearer ${data.session.access_token}`;
    } catch { /* not signed in: the server still rate-limits by IP */ }
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 9000);
    const res = await fetch('/api/w2/rate-prompt', { method: 'POST', headers, body: JSON.stringify({ prompt: text }), signal: ctrl.signal });
    clearTimeout(t);
    if (!res.ok) return null;
    const r = await res.json();
    if (typeof r?.stars !== 'number' || !r?.parts) return null;
    return { stars: r.stars, parts: r.parts, praise: r.praise || PRAISE[r.stars - 1], tip: r.tip || '', source: 'ai' };
  } catch {
    return null;
  }
}

export default function W2PromptWrite({ config, isChecked, onSelect }: { config?: W2PromptWriteConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const [text, setText] = useState('');
  const [rating, setRating] = useState<Rating | null>(null);
  const [busy, setBusy] = useState(false);
  const [rounds, setRounds] = useState(0);
  const done = useRef(false);
  const [selfCheck, setSelfCheck] = useState(false); // AI unreachable: the kid ticks the parts they wrote
  const [ticked, setTicked] = useState<Record<PartKey, boolean>>(NONE);
  const locked = isChecked || done.current;
  const canRate = text.trim().length >= 12 && !busy && !locked;

  const finish = () => {
    if (done.current) return;
    done.current = true;
    onSelect(true);
  };

  const show = (r: Rating) => {
    setRating(r);
    const n = rounds + 1;
    setRounds(n);
    soundManager.play(r.stars >= 4 ? 'cheer' : 'pop');
    haptic(r.stars >= 4 ? 'complete' : 'correct');
    if (r.stars >= 5) {
      confetti({ particleCount: 120, spread: 90, origin: { y: 0.6 } });
      finish();
    } else if (n >= 3) {
      finish();
    }
  };

  const rate = async () => {
    if (!canRate) return;
    setBusy(true);
    soundManager.play('whoosh');
    haptic('tap');
    const r = await rateWithAi(text.trim());
    setBusy(false);
    if (r) { setSelfCheck(false); show(r); return; }
    // AI unreachable: let the kid check their own prompt against the recipe.
    soundManager.play('pop');
    setRating(null);
    setTicked(NONE);
    setSelfCheck(true);
  };

  const countSelf = () => {
    if (locked) return;
    setSelfCheck(false);
    show(rateFromParts(ticked));
  };

  useEffect(() => { if (isChecked) done.current = true; }, [isChecked]);

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config?.levelTag} />

      <div className="rounded-2xl bg-[#111827] p-2.5 ring-1 ring-white/10">
        <textarea
          value={text}
          onChange={e => { setText(e.target.value.slice(0, 400)); }}
          disabled={locked}
          rows={4}
          placeholder={config?.placeholder || 'Make a page for…'}
          className="w-full resize-none rounded-xl bg-transparent p-1.5 text-[15px] font-semibold leading-snug text-white outline-none placeholder:text-slate-500 select-text"
        />
        <div className="flex flex-wrap gap-1.5">
          {!selfCheck && PARTS.map(p => {
            const on = !!rating?.parts?.[p.key];
            return (
              <motion.span
                key={p.key}
                animate={on ? { scale: [1, 1.12, 1] } : { scale: 1 }}
                transition={{ duration: 0.3 }}
                className={`rounded-full px-2 py-1 text-[11px] font-black transition-colors ${
                  on ? 'bg-emerald-400 text-emerald-950' : 'bg-white/10 text-slate-400'
                }`}
              >
                {p.emoji} {p.label}
              </motion.span>
            );
          })}
        </div>
      </div>

      {busy ? (
          <motion.div key="busy" initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-violet-500/15 py-4 text-sm font-black text-violet-200">
            <motion.span animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}><Sparkles className="h-4 w-4" /></motion.span>
            Chikoo is reading your prompt…
          </motion.div>
        ) : selfCheck ? (
          <motion.div key="self" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <p className="text-center text-[13px] font-black leading-snug text-amber-200">
              Chikoo can't reach the AI right now 😅<br />Check it yourself: tap each part you wrote!
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {PARTS.map(p => (
                <motion.button key={p.key} type="button" whileTap={{ scale: 0.97 }}
                  onClick={() => { soundManager.play('click'); setTicked(t => ({ ...t, [p.key]: !t[p.key] })); }}
                  className={`flex min-h-[38px] items-center gap-2 rounded-xl px-2.5 text-left text-[13px] font-bold ${
                    ticked[p.key] ? 'bg-emerald-400 text-emerald-950' : 'bg-white/10 text-slate-200'
                  }`}>
                  <span>{ticked[p.key] ? '✅' : p.emoji}</span> {p.ask}
                </motion.button>
              ))}
            </div>
            <motion.button type="button" whileTap={{ scale: 0.96 }} onClick={countSelf}
              className="mt-2 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-[15px] font-black text-white shadow-[0_4px_0_#9a3412]">
              <Star className="h-5 w-5" /> Count my stars
            </motion.button>
          </motion.div>
        ) : rating ? (
          <motion.div key={`r-${rounds}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <div className="flex justify-center gap-1">
              {[1, 2, 3, 4, 5].map(i => (
                <motion.span key={i} initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ delay: i * 0.12, type: 'spring', stiffness: 400, damping: 14 }}>
                  <Star className={`h-8 w-8 ${i <= rating.stars ? 'fill-amber-400 text-amber-400' : 'text-slate-600'}`} />
                </motion.span>
              ))}
            </div>
            <p className="mt-1.5 text-center text-[15px] font-black text-white">{rating.praise}</p>
            {rating.stars < 5 && rating.tip && (
              <p className="mt-1 text-center text-[13px] font-bold leading-snug text-amber-200">💡 {rating.tip}</p>
            )}
          </motion.div>
        ) : null}

      {!locked && !selfCheck && (
        <div className="mt-3 flex gap-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={rate}
            disabled={!canRate}
            className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-2xl text-[15px] font-black transition-colors ${
              canRate ? 'bg-gradient-to-r from-amber-400 to-orange-500 text-white shadow-[0_4px_0_#9a3412]' : 'bg-white/10 text-slate-500'
            }`}
          >
            <Star className="h-5 w-5" /> {rating ? 'Rate again' : 'Rate my prompt'}
          </motion.button>
          {rating && (
            <motion.button
              type="button"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => { soundManager.play('correct'); finish(); }}
              className="min-h-[46px] rounded-2xl bg-emerald-500 px-4 text-[15px] font-black text-white shadow-[0_4px_0_#065f46]"
            >
              Done ✓
            </motion.button>
          )}
        </div>
      )}
    </div>
  );
}
