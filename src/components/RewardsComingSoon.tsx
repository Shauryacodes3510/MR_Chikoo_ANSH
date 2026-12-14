import { motion } from 'framer-motion';
import { Lock, Sparkles, ChevronRight } from 'lucide-react';
import cookiesIcon from '@/cookies.webp';
import { soundManager } from '../lib/sounds';

// Fixed positions so the decoration doesn't jump between renders.
const STARS = [
  { l: '8%', t: '6%', s: 10, d: 0 }, { l: '86%', t: '4%', s: 8, d: 0.6 }, { l: '18%', t: '38%', s: 7, d: 1.2 },
  { l: '92%', t: '30%', s: 9, d: 0.3 }, { l: '4%', t: '62%', s: 8, d: 0.9 }, { l: '94%', t: '58%', s: 7, d: 1.5 },
  { l: '48%', t: '2%', s: 6, d: 1.8 }, { l: '70%', t: '44%', s: 6, d: 0.4 },
];
const CONFETTI = [
  { l: '12%', c: '#f59e0b', d: 0, r: 20 }, { l: '28%', c: '#a855f7', d: 1.4, r: -30 }, { l: '44%', c: '#22d3ee', d: 0.7, r: 45 },
  { l: '62%', c: '#f43f5e', d: 2.1, r: -15 }, { l: '78%', c: '#facc15', d: 0.3, r: 30 }, { l: '90%', c: '#4ade80', d: 1.8, r: -40 },
];
const FLOAT_COOKIES = [
  { l: '6%', t: '14%', s: 26, d: 0, rot: -15 }, { l: '84%', t: '10%', s: 22, d: 0.8, rot: 20 },
  { l: '80%', t: '52%', s: 18, d: 1.6, rot: -25 }, { l: '10%', t: '50%', s: 16, d: 1.1, rot: 10 },
];
const TEASERS = [
  { img: '/gifts/reward-macbook.webp', label: 'MacBook', ring: 'from-sky-500/35 to-blue-500/5' },
  { img: '/gifts/reward-ipad.webp', label: 'iPad', ring: 'from-pink-500/35 to-rose-500/5' },
  { img: '/gifts/reward-boat-headphones.webp', label: 'boAt headphones', ring: 'from-amber-400/35 to-orange-500/5' },
];

function Star({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0c.6 6.6 5.4 11.4 12 12-6.6.6-11.4 5.4-12 12-.6-6.6-5.4-11.4-12-12C6.6 11.4 11.4 6.6 12 0z" />
    </svg>
  );
}

export default function RewardsComingSoon({ cookies, onBackToHome }: { cookies: number; onBackToHome: () => void }) {
  return (
    <div className="relative flex h-full flex-col overflow-y-auto overflow-x-hidden px-5 pt-4 pb-28 text-white">
      {/* Page-level ambient glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[130%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(147,51,234,0.35),transparent)]" />
      <div className="pointer-events-none absolute top-1/3 -right-20 h-64 w-64 rounded-full bg-[radial-gradient(closest-side,rgba(245,158,11,0.18),transparent)]" />

      {/* Header */}
      <div className="relative flex h-9 shrink-0 items-center gap-2">
        <h1 className="font-display text-[28px] font-black tracking-tight">Rewards</h1>
        <motion.span
          className="text-amber-300"
          animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: 'easeInOut' }}
        >
          <Sparkles size={20} className="fill-amber-300" />
        </motion.span>
      </div>

      {/* Cookie balance */}
      <div className="relative mt-4 flex shrink-0 items-center gap-3 overflow-hidden rounded-[22px] border border-amber-400/20 bg-gradient-to-r from-[#2a1f12] via-[#1c1c1e] to-[#1c1c1e] px-4 py-3">
        <motion.img
          src={cookiesIcon}
          alt=""
          className="h-10 w-10 object-contain drop-shadow-[0_4px_10px_rgba(245,158,11,0.45)]"
          animate={{ rotate: [0, -10, 10, 0] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut', repeatDelay: 1 }}
        />
        <span className="flex-1 font-display text-base font-black text-white/90">Your cookies</span>
        <span className="font-display text-2xl font-black tabular-nums text-amber-300 drop-shadow-[0_0_12px_rgba(251,191,36,0.45)]">
          {cookies.toLocaleString()}
        </span>
        {/* shine sweep */}
        <motion.div
          className="pointer-events-none absolute inset-y-0 w-16 -skew-x-12 bg-gradient-to-r from-transparent via-white/10 to-transparent"
          initial={{ left: '-20%' }}
          animate={{ left: ['-20%', '120%'] }}
          transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut', repeatDelay: 2.5 }}
        />
      </div>

      {/* Hero */}
      <div className="relative mt-4 shrink-0 overflow-hidden rounded-[28px] border border-violet-400/25 bg-gradient-to-b from-[#2a1846] via-[#1d1530] to-[#151515] px-5 pt-5 pb-6 text-center shadow-[0_0_40px_rgba(147,51,234,0.18)]">
        {/* rotating sun rays behind the chest */}
        <motion.div
          className="pointer-events-none absolute left-[62%] top-[34%] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-40 [mask-image:radial-gradient(closest-side,black,transparent)]"
          style={{ background: 'repeating-conic-gradient(rgba(251,191,36,0.55) 0deg 10deg, transparent 10deg 24deg)' }}
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 30, ease: 'linear' }}
        />
        <div className="pointer-events-none absolute left-[62%] top-[34%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/30 blur-3xl" />

        {/* twinkling stars */}
        {STARS.map((s, i) => (
          <motion.span
            key={i}
            className="pointer-events-none absolute text-amber-200"
            style={{ left: s.l, top: s.t }}
            animate={{ opacity: [0.15, 1, 0.15], scale: [0.6, 1.1, 0.6] }}
            transition={{ repeat: Infinity, duration: 2.2, delay: s.d, ease: 'easeInOut' }}
          >
            <Star size={s.s} />
          </motion.span>
        ))}

        {/* falling confetti */}
        {CONFETTI.map((c, i) => (
          <motion.span
            key={i}
            className="pointer-events-none absolute top-0 h-2.5 w-1.5 rounded-sm"
            style={{ left: c.l, background: c.c }}
            initial={{ y: -20, opacity: 0, rotate: 0 }}
            animate={{ y: [-20, 260], opacity: [0, 1, 1, 0], rotate: [0, c.r * 6] }}
            transition={{ repeat: Infinity, duration: 4.5, delay: c.d, ease: 'linear' }}
          />
        ))}

        {/* floating cookies */}
        {FLOAT_COOKIES.map((c, i) => (
          <motion.img
            key={i}
            src={cookiesIcon}
            alt=""
            className="pointer-events-none absolute drop-shadow-[0_4px_8px_rgba(0,0,0,0.4)]"
            style={{ left: c.l, top: c.t, width: c.s, height: c.s }}
            animate={{ y: [0, -10, 0], rotate: [c.rot, c.rot + 20, c.rot] }}
            transition={{ repeat: Infinity, duration: 3.2, delay: c.d, ease: 'easeInOut' }}
          />
        ))}

        {/* Coming soon badge */}
        <motion.div
          className="relative mx-auto mb-1 inline-flex items-center gap-1.5 rounded-full border border-amber-300/50 bg-amber-400/15 px-3 py-1 text-[11px] font-black uppercase tracking-[0.14em] text-amber-200"
          animate={{ boxShadow: ['0 0 0 0 rgba(251,191,36,0.0)', '0 0 0 6px rgba(251,191,36,0.12)', '0 0 0 0 rgba(251,191,36,0.0)'] }}
          transition={{ repeat: Infinity, duration: 2 }}
        >
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-amber-300" />
          Unlocking soon
        </motion.div>

        <motion.img
          src="/mascot/chikoo_rewards_chest.webp"
          alt="Chikoo showing a treasure chest"
          className="relative mx-auto w-full max-w-[290px] object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.5)]"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: [0, -5, 0], scale: 1 }}
          transition={{ opacity: { duration: 0.3 }, scale: { duration: 0.3 }, y: { repeat: Infinity, duration: 3, ease: 'easeInOut' } }}
        />
        <h2 className="relative mt-3 bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300 bg-clip-text font-display text-[26px] font-black text-transparent">
          Rewards coming soon!
        </h2>
        <p className="relative mt-1 text-sm font-semibold text-white/65">Keep learning to earn more cookies 🍪</p>
      </div>

      {/* What's inside the chest */}
      <div className="relative mt-5 shrink-0">
        <p className="mb-2.5 text-xs font-black uppercase tracking-[0.14em] text-white/45">Coming to the chest</p>
        <div className="grid grid-cols-3 gap-2.5">
          {TEASERS.map((t, i) => (
            <motion.div
              key={t.label}
              className={`relative flex flex-col items-center gap-1.5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b ${t.ring} px-2 pt-4 pb-3`}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 + i * 0.08 }}
            >
              <div className="pointer-events-none absolute left-1/2 top-8 h-14 w-14 -translate-x-1/2 rounded-full bg-white/15 blur-xl" />
              <motion.img
                src={t.img}
                alt={t.label}
                draggable={false}
                className="relative h-14 w-full object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.45)]"
                animate={{ y: [0, -3, 0] }}
                transition={{ repeat: Infinity, duration: 2.4, delay: i * 0.3, ease: 'easeInOut' }}
              />
              <span className="absolute right-1.5 top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-black/50">
                <Lock size={11} className="text-white/80" />
              </span>
              <span className="text-[11px] font-black leading-tight text-white/80">{t.label}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* CTA pinned low, just above the bottom nav */}
      <div className="min-h-6 flex-1" />
      <motion.button
        type="button"
        onClick={() => { soundManager.play('click'); onBackToHome(); }}
        className="relative flex w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-b from-[#9b4dff] to-[#7c2cf0] py-4 font-display text-lg font-black text-white shadow-[0_6px_0_#5b1bb5,0_10px_24px_rgba(124,44,240,0.4)] active:translate-y-[3px] active:shadow-[0_3px_0_#5b1bb5]"
        animate={{ scale: [1, 1.02, 1] }}
        transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
      >
        <span className="relative z-10">Continue learning</span>
        <motion.span className="relative z-10" animate={{ x: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1.2 }}>
          <ChevronRight size={22} strokeWidth={3} />
        </motion.span>
        <motion.span
          className="pointer-events-none absolute inset-y-0 w-20 -skew-x-12 bg-gradient-to-r from-transparent via-white/30 to-transparent"
          initial={{ left: '-25%' }}
          animate={{ left: ['-25%', '125%'] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut', repeatDelay: 2 }}
        />
      </motion.button>
    </div>
  );
}
