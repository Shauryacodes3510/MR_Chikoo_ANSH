import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * The "Ship It!" launch show (Lesson 1.8), played after 3-2-1. Chikoo is in every scene:
 *   save  📦 Chikoo throws code pieces into the GitHub code cupboard
 *   build 🚀 Chikoo rides the rocket while Vercel builds, then BLAST OFF (or a sputter if it failed)
 *   link  🔗 the rocket lands by the Earth, the real link types itself out, Chikoo cheers
 * The parent decides the timing; this component only draws the current scene.
 */
export type LaunchScene = 'save' | 'build' | 'link';
export type BuildState = 'running' | 'done' | 'fail';

const CODE_CHIPS = [
  { t: '<h1>', c: 'bg-orange-400 text-orange-950' },
  { t: '.css {}', c: 'bg-sky-400 text-sky-950' },
  { t: '"json"', c: 'bg-amber-300 text-amber-950' },
  { t: 'onclick', c: 'bg-yellow-300 text-yellow-950' },
  { t: '<button>', c: 'bg-orange-300 text-orange-950' },
  { t: 'color:', c: 'bg-sky-300 text-sky-950' },
];

const STEP_PILLS = [
  { k: 'save', e: '📦', t: 'GitHub' },
  { k: 'build', e: '🚀', t: 'Vercel' },
  { k: 'link', e: '🔗', t: 'Link' },
] as const;

export default function W2LaunchShow({ scene, build, url }: { scene: LaunchScene; build: BuildState; url?: string }) {
  const sceneIdx = scene === 'save' ? 0 : scene === 'build' ? 1 : 2;
  const shaking = scene === 'build' && build === 'done';
  return (
    <motion.div
      animate={shaking ? { x: [0, -4, 4, -3, 3, -2, 2, 0] } : { x: 0 }}
      transition={{ duration: 0.6 }}
      className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#070b1f] via-indigo-950 to-violet-900 text-white shadow-xl"
      style={{ height: 440 }}
    >
      <StarField fast={shaking || scene === 'link'} />

      {/* Scenes swap straight away (no exit wait), each one animates itself in. */}
      {scene === 'save' && <SaveScene key="save" />}
      {scene === 'build' && <BuildScene key="build" build={build} />}
      {scene === 'link' && <LinkScene key="link" url={url} />}

      {/* step tracker */}
      <div className="absolute inset-x-3 bottom-3 flex gap-1.5">
        {STEP_PILLS.map((p, i) => {
          const done = i < sceneIdx || (i === 2 && scene === 'link');
          const now = i === sceneIdx && !done;
          const failed = i === 1 && scene === 'build' && build === 'fail';
          return (
            <motion.div
              key={p.k}
              animate={done ? { scale: [0.9, 1.08, 1] } : {}}
              className={`flex min-h-[34px] flex-1 items-center justify-center gap-1 rounded-xl text-[12px] font-black transition-colors ${
                failed ? 'bg-rose-500 text-white' : done ? 'bg-emerald-400 text-emerald-950' : now ? 'bg-white/20 text-white ring-1 ring-white/40' : 'bg-white/5 text-white/40'
              }`}
            >
              <span className="text-[15px]">{failed ? '💥' : done ? '✅' : p.e}</span>
              {p.t}
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}

/* ---------------- scene 1: save to GitHub ---------------- */

function SaveScene() {
  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Caption text="📦 Saving your code to GitHub…" sub="GitHub = the code cupboard" />

      {/* the cupboard */}
      <motion.div
        className="absolute right-5 top-[92px] flex h-[118px] w-[118px] flex-col items-center justify-center rounded-3xl border-4 border-slate-200 bg-slate-800 shadow-[0_0_30px_rgba(167,139,250,.55)]"
        initial={{ scale: 0.4, opacity: 0, rotate: -8 }}
        animate={{ scale: [0.4, 1.1, 1, 1, 1.12, 1], opacity: 1, rotate: 0 }}
        transition={{ duration: 2, times: [0, 0.15, 0.25, 0.78, 0.86, 1] }}
      >
        <span className="text-[52px] leading-none">📦</span>
        <span className="mt-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-black text-slate-900">GitHub</span>
        <motion.span
          className="absolute -right-3 -top-3 text-[30px]"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 0, 1.4, 1] }}
          transition={{ duration: 2, times: [0, 0.8, 0.9, 1] }}
        >
          ✅
        </motion.span>
      </motion.div>

      {/* flying code chips: from Chikoo's hands (bottom-left) into the cupboard (top-right) */}
      {CODE_CHIPS.map((c, i) => (
        <motion.span
          key={c.t}
          className={`absolute rounded-lg px-2 py-1 font-mono text-[12px] font-black shadow-lg ${c.c}`}
          style={{ left: 96, top: 250 }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0.6, rotate: 0 }}
          animate={{
            x: [0, 70 + i * 6, 175],
            y: [0, -150 - (i % 3) * 18, -110],
            opacity: [0, 1, 1, 0],
            scale: [0.6, 1.1, 0.4],
            rotate: [0, i % 2 ? 200 : -200, 360],
          }}
          transition={{ duration: 0.95, delay: 0.25 + i * 0.22, ease: 'easeInOut', times: [0, 0.55, 1] }}
        >
          {c.t}
        </motion.span>
      ))}

      {/* Chikoo throwing */}
      <motion.img
        src="/w2/press.webp"
        alt="Chikoo"
        className="absolute bottom-[56px] left-2 h-[170px] w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,.5)]"
        initial={{ x: -120, opacity: 0 }}
        animate={{ x: 0, opacity: 1, rotate: [0, -6, 4, -6, 4, -6, 0], y: [0, -4, 0, -4, 0, -4, 0] }}
        transition={{ x: { type: 'spring', stiffness: 160, damping: 14 }, rotate: { duration: 1.6, delay: 0.25 }, y: { duration: 1.6, delay: 0.25 } }}
      />
      <Bubble className="bottom-[214px] left-[18px]" delay={0.2} text="Into the cupboard! 💪" />
    </motion.div>
  );
}

/* ---------------- scene 2: build on Vercel + blast off ---------------- */

function BuildScene({ build }: { build: BuildState }) {
  const [pct, setPct] = useState(0);
  useEffect(() => {
    if (build === 'done') { setPct(100); return; }
    if (build === 'fail') return;
    const id = window.setInterval(() => setPct(p => (p < 88 ? p + Math.max(1, Math.round((90 - p) / 9)) : p)), 90);
    return () => window.clearInterval(id);
  }, [build]);

  const blast = build === 'done';
  const fail = build === 'fail';

  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.3 }}>
      <Caption
        text={fail ? '💥 Oops! The rocket stopped.' : blast ? '🚀 BLAST OFF!' : '🚀 Vercel is building your app…'}
        sub={fail ? "Don't worry, your app is safe!" : 'Vercel = the shop that gives you a link'}
      />

      {/* build bar */}
      <div className="absolute inset-x-6 top-[84px]">
        <div className="h-4 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/25">
          <motion.div
            className={`h-full rounded-full ${fail ? 'bg-rose-500' : 'bg-gradient-to-r from-emerald-400 via-lime-300 to-yellow-300'}`}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.25 }}
          />
        </div>
        <p className="mt-1 text-center font-mono text-[12px] font-black text-lime-200">
          {fail ? 'build stopped' : blast ? 'build ✓ 100%' : `building… ${pct}%`}
        </p>
      </div>

      {/* spinning gears */}
      {!blast && !fail && (
        <>
          <motion.span className="absolute left-5 top-[150px] text-[34px]" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1.6, ease: 'linear' }}>⚙️</motion.span>
          <motion.span className="absolute right-6 top-[176px] text-[26px]" animate={{ rotate: -360 }} transition={{ repeat: Infinity, duration: 1.1, ease: 'linear' }}>⚙️</motion.span>
          <motion.span className="absolute left-10 top-[210px] text-[20px]" animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 0.9, ease: 'linear' }}>🔧</motion.span>
        </>
      )}

      {/* launch pad */}
      <div className="absolute bottom-[52px] left-1/2 h-3 w-40 -translate-x-1/2 rounded-full bg-slate-500/70" />

      {/* rocket + Chikoo rider */}
      <motion.div
        className="absolute left-1/2 flex w-[150px] -translate-x-1/2 flex-col items-center"
        style={{ bottom: 58 }}
        animate={
          blast
            ? { y: [0, 10, -620], scale: [1, 0.95, 0.7] }
            : fail
              ? { y: [0, -40, 6, 0], rotate: [0, -10, 14, 8] }
              : { x: [0, -2, 2, -1, 1, 0] }
        }
        transition={blast ? { duration: 1.1, times: [0, 0.15, 1], ease: 'easeIn' } : fail ? { duration: 0.9 } : { repeat: Infinity, duration: 0.3 }}
      >
        <motion.img
          src={fail ? '/w2/think.webp' : '/w2/jump.webp'}
          alt="Chikoo"
          className="relative z-10 -mb-12 h-[112px] w-auto drop-shadow-[0_4px_10px_rgba(0,0,0,.5)]"
          animate={blast ? {} : fail ? {} : { y: [0, -5, 0] }}
          transition={{ repeat: Infinity, duration: 0.6 }}
        />
        <span className="relative text-[96px] leading-none" style={{ display: 'inline-block', transform: 'rotate(-45deg)' }}>🚀</span>
        {/* flame */}
        {!fail && (
          <motion.div
            className="-mt-3 flex flex-col items-center"
            animate={{ scaleY: blast ? [1.4, 2.2, 1.6] : [0.6, 1, 0.7], opacity: [0.9, 1, 0.9] }}
            transition={{ repeat: Infinity, duration: 0.18 }}
            style={{ transformOrigin: 'top' }}
          >
            <span className="h-10 w-7 rounded-b-full bg-gradient-to-b from-yellow-200 via-orange-400 to-transparent blur-[1px]" />
          </motion.div>
        )}
      </motion.div>

      {/* smoke at the pad */}
      {(blast || fail) && (
        <div className="absolute inset-x-0 bottom-[40px] flex justify-center gap-1">
          {Array.from({ length: 7 }).map((_, i) => (
            <motion.span
              key={i}
              className="text-[34px]"
              initial={{ opacity: 0, scale: 0.3, x: 0 }}
              animate={{ opacity: [0, 1, 0], scale: [0.3, 1.6, 2], x: (i - 3) * 22 }}
              transition={{ duration: 1.2, delay: i * 0.04 }}
            >
              {fail ? '💨' : '☁️'}
            </motion.span>
          ))}
        </div>
      )}

      {!blast && !fail && <Bubble className="bottom-[236px] right-3" delay={0.3} text="Hold on tight! 🤩" />}
      {fail && <Bubble className="bottom-[236px] right-3" delay={0.2} text="Phew… let's try later!" />}
    </motion.div>
  );
}

/* ---------------- scene 3: the link is ready ---------------- */

function LinkScene({ url }: { url?: string }) {
  const shown = useMemo(() => (url ? url.replace(/^https?:\/\//, '') : 'mrchikoo.app/p/your-app'), [url]);
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setN(x => (x >= shown.length ? x : x + 1)), 45);
    return () => window.clearInterval(id);
  }, [shown]);

  return (
    <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
      <Caption text="🔗 Your link is ready!" sub="Anyone, anywhere can open it 🌍" />

      {/* Earth */}
      <motion.div
        className="absolute left-1/2 -translate-x-1/2 text-[190px] leading-none"
        style={{ bottom: -70 }}
        initial={{ y: 160 }}
        animate={{ y: 0, rotate: [0, 8] }}
        transition={{ y: { type: 'spring', stiffness: 70, damping: 14 }, rotate: { duration: 3 } }}
      >
        🌍
      </motion.div>

      {/* rocket swoops in and circles the Earth */}
      <motion.span
        className="absolute text-[40px]"
        style={{ left: '50%', top: 150 }}
        initial={{ x: -220, y: -160, rotate: 45, opacity: 0 }}
        animate={{ x: [-220, 90, -110, 40], y: [-160, 0, 40, -30], rotate: [45, 120, 300, 405], opacity: 1 }}
        transition={{ duration: 2.2, ease: 'easeInOut' }}
      >
        🚀
      </motion.span>

      {/* link chip typing itself out */}
      <motion.div
        className="absolute inset-x-4 top-[92px] rounded-2xl bg-white px-3 py-2.5 text-center shadow-[0_0_30px_rgba(52,211,153,.7)] ring-4 ring-emerald-400"
        initial={{ scale: 0.3, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.25 }}
      >
        <p className="text-[10.5px] font-black uppercase tracking-widest text-emerald-600">🔗 your link</p>
        <p className="break-all font-mono text-[14px] font-black text-slate-900">
          {shown.slice(0, n)}
          <motion.span animate={{ opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 0.5 }} className="text-violet-500">|</motion.span>
        </p>
      </motion.div>

      {/* Chikoo pops up cheering */}
      <motion.img
        src="/w2/wow.webp"
        alt="Chikoo"
        className="absolute bottom-[96px] left-1 h-[150px] w-auto drop-shadow-[0_6px_14px_rgba(0,0,0,.5)]"
        initial={{ y: 200, rotate: -20 }}
        animate={{ y: 0, rotate: [-20, 8, -4, 0] }}
        transition={{ y: { type: 'spring', stiffness: 180, damping: 11, delay: 0.5 }, rotate: { duration: 0.9, delay: 0.5 } }}
      />
      <Bubble className="bottom-[236px] left-[96px]" delay={0.9} text="We're LIVE! 🎉" big />

      {/* sparkle burst */}
      {Array.from({ length: 10 }).map((_, i) => {
        const a = (i / 10) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="absolute text-[20px]"
            style={{ left: '50%', top: 130 }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4 }}
            animate={{ x: Math.cos(a) * 150, y: Math.sin(a) * 110, opacity: [0, 1, 0], scale: [0.4, 1.2, 0.6] }}
            transition={{ duration: 1.3, delay: 0.4 + (i % 3) * 0.08 }}
          >
            {i % 2 ? '✨' : '⭐'}
          </motion.span>
        );
      })}
    </motion.div>
  );
}

/* ---------------- bits ---------------- */

function Caption({ text, sub }: { text: string; sub: string }) {
  return (
    <div className="absolute inset-x-3 top-3 text-center">
      <motion.p key={text} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
        className="text-[18px] font-black leading-tight drop-shadow-[0_2px_6px_rgba(0,0,0,.6)]">
        {text}
      </motion.p>
      <p className="mt-0.5 text-[11.5px] font-bold text-violet-200">{sub}</p>
    </div>
  );
}

function Bubble({ text, className, delay = 0, big }: { text: string; className: string; delay?: number; big?: boolean }) {
  return (
    <motion.div
      className={`absolute z-20 rounded-2xl bg-white px-3 py-1.5 font-black text-slate-800 shadow-lg ${big ? 'text-[16px]' : 'text-[13px]'} ${className}`}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 15, delay }}
    >
      {text}
    </motion.div>
  );
}

function StarField({ fast }: { fast: boolean }) {
  const stars = useMemo(() => Array.from({ length: 34 }, (_, i) => ({ x: (i * 37) % 100, y: (i * 53) % 100, s: 1 + (i % 3), d: (i % 7) * 0.25 })), []);
  return (
    <div className="pointer-events-none absolute inset-0">
      {stars.map((st, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-white"
          style={{ left: `${st.x}%`, top: `${st.y}%`, width: st.s, height: fast ? st.s * 9 : st.s }}
          animate={fast ? { y: [0, 460], opacity: [0.9, 0.9] } : { opacity: [0.2, 1, 0.2] }}
          transition={fast ? { repeat: Infinity, duration: 0.5 + (i % 4) * 0.15, ease: 'linear', delay: st.d * 0.3 } : { repeat: Infinity, duration: 1.6 + (i % 3) * 0.5, delay: st.d }}
        />
      ))}
    </div>
  );
}
