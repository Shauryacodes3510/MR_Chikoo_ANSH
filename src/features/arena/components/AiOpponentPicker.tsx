import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Gauge, Play } from 'lucide-react';
import { RivalProfile } from '../types/arena.types';
import { RIVAL_PROFILES } from '../constants/arena.constants';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';

/**
 * "Race vs AI" setup, chess-app style: pick a difficulty, then pick the AI you want to race.
 * The big card on top previews the chosen AI (avatar, rating, intro line).
 */

type Level = 'easy' | 'medium' | 'hard';

const LEVELS: { id: Level; label: string; hint: string; color: string; dark: string }[] = [
  { id: 'easy', label: 'Easy', hint: 'Warm up', color: '#4ade80', dark: '#15803d' },
  { id: 'medium', label: 'Medium', hint: 'Real race', color: '#fbbf24', dark: '#b45309' },
  { id: 'hard', label: 'Hard', hint: 'Boss mode', color: '#f87171', dark: '#b91c1c' }
];

const SPEED_MIN = 100;
const SPEED_MAX = 220;

function rivalsFor(level: Level) {
  return RIVAL_PROFILES.filter(r => r.difficulty === level).sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0));
}

function AiAvatar({ rival, size }: { rival: RivalProfile; size: number }) {
  return (
    <div
      className="relative shrink-0 rounded-full flex items-center justify-center"
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 30%, ${rival.colorTheme}66, ${rival.colorTheme}22 60%, rgba(8,18,45,0.9))`,
        border: `2px solid ${rival.colorTheme}`,
        boxShadow: `0 0 18px ${rival.colorTheme}55`
      }}
    >
      <span style={{ fontSize: size * 0.5, lineHeight: 1 }} role="img" aria-label={rival.name}>
        {rival.avatar}
      </span>
    </div>
  );
}

export default function AiOpponentPicker({
  initialRival,
  onBack,
  onStart
}: {
  initialRival: RivalProfile;
  onBack: () => void;
  onStart: (rival: RivalProfile) => void;
}) {
  const { t } = useTranslation();
  const [level, setLevel] = useState<Level>(
    initialRival.difficulty === 'boss' ? 'hard' : (initialRival.difficulty as Level)
  );
  const [selected, setSelected] = useState<RivalProfile>(initialRival);
  const list = useMemo(() => rivalsFor(level), [level]);
  const levelInfo = LEVELS.find(l => l.id === level)!;

  const pickLevel = (next: Level) => {
    if (next === level) return;
    soundManager.play('click');
    setLevel(next);
    const first = rivalsFor(next)[0];
    if (first) setSelected(first);
  };

  const pickRival = (r: RivalProfile) => {
    soundManager.play('click');
    setSelected(r);
  };

  return (
    <div className="relative w-full min-h-[100dvh] flex-1 flex flex-col text-white select-none overflow-hidden">
      {/* background */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, #0a1430 0%, #0e1d44 50%, #070f26 100%)' }} />
        <motion.div
          key={selected.id}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute left-1/2 top-24 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl"
          style={{ background: `${selected.colorTheme}33` }}
        />
      </div>

      <div className="w-full max-w-md mx-auto flex-1 min-h-0 flex flex-col px-4 pt-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]">
        {/* header */}
        <header className="flex items-center gap-3">
          <motion.button
            whileTap={{ scale: 0.92 }}
            onClick={() => {
              soundManager.play('click');
              onBack();
            }}
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer shrink-0"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.18)' }}
            aria-label={t('common.back', 'Back')}
          >
            <ArrowLeft size={17} />
          </motion.button>
          <h1 className="text-[22px] font-black tracking-tight">{t('arena.ai.title', 'Choose your AI')}</h1>
        </header>

        {/* preview of the selected AI */}
        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 10, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.22 }}
            className="mt-4 flex flex-col items-center text-center"
          >
            <motion.div animate={{ y: [0, -5, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
              <AiAvatar rival={selected} size={92} />
            </motion.div>
            <div className="mt-2.5 flex items-center gap-2">
              <span className="text-[20px] font-black">{selected.name}</span>
              <span
                className="px-2 py-0.5 rounded-md text-[12px] font-black tabular-nums text-slate-900"
                style={{ background: levelInfo.color }}
              >
                {selected.rating ?? '—'}
              </span>
            </div>
            <span className="text-[13px] font-semibold text-sky-100/70">{selected.title}</span>
            <div
              className="relative mt-3 max-w-[300px] px-4 py-2.5 rounded-2xl text-[13.5px] font-semibold text-sky-50/90 leading-snug"
              style={{ background: 'rgba(22,44,98,0.7)', border: `1px solid ${selected.colorTheme}55` }}
            >
              <span
                className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45"
                style={{ background: 'rgb(22,44,98)', borderLeft: `1px solid ${selected.colorTheme}55`, borderTop: `1px solid ${selected.colorTheme}55` }}
              />
              “{selected.quotes.intro}”
            </div>
          </motion.div>
        </AnimatePresence>

        {/* difficulty */}
        <p className="mt-5 mb-2 text-[12px] font-black uppercase tracking-[0.14em] text-sky-200/60">
          {t('arena.ai.difficulty', 'Difficulty')}
        </p>
        <div className="grid grid-cols-3 gap-2 p-1 rounded-2xl" style={{ background: 'rgba(8,18,45,0.7)', border: '1px solid rgba(125,170,255,0.18)' }}>
          {LEVELS.map(l => {
            const active = l.id === level;
            return (
              <button
                key={l.id}
                onClick={() => pickLevel(l.id)}
                className="relative rounded-xl py-2 cursor-pointer"
                aria-pressed={active}
              >
                {active && (
                  <motion.span
                    layoutId="ai-level-pill"
                    className="absolute inset-0 rounded-xl"
                    style={{ background: `linear-gradient(180deg, ${l.color}, ${l.dark})`, boxShadow: `0 3px 0 ${l.dark}aa` }}
                    transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  />
                )}
                <span className={`relative block text-[15px] font-black ${active ? 'text-slate-900' : 'text-white'}`}>
                  {t(`arena.ai.level_${l.id}`, l.label)}
                </span>
                <span className={`relative block text-[11px] font-bold ${active ? 'text-slate-900/70' : 'text-sky-200/50'}`}>
                  {t(`arena.ai.level_${l.id}_hint`, l.hint)}
                </span>
              </button>
            );
          })}
        </div>

        {/* AI list */}
        <p className="mt-5 mb-2 text-[12px] font-black uppercase tracking-[0.14em] text-sky-200/60">
          {t('arena.ai.opponent', 'Opponent')}
        </p>
        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 flex flex-col gap-2.5">
          {list.map(r => {
            const active = r.id === selected.id;
            const speed = Math.max(0.08, Math.min(1, (r.botBaseSpeed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)));
            return (
              <motion.button
                key={r.id}
                layout
                whileTap={{ scale: 0.98 }}
                onClick={() => pickRival(r)}
                className="w-full flex items-center gap-3 rounded-2xl p-3 text-left cursor-pointer"
                style={{
                  background: active ? `linear-gradient(90deg, ${r.colorTheme}30, rgba(22,44,98,0.85))` : 'rgba(22,44,98,0.55)',
                  border: `2px solid ${active ? r.colorTheme : 'rgba(125,170,255,0.18)'}`
                }}
              >
                <AiAvatar rival={r} size={48} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-black text-[15.5px] truncate">{r.name}</span>
                    <span className="text-[12px] font-black tabular-nums text-sky-200/70">({r.rating ?? '—'})</span>
                  </div>
                  <span className="block text-[12px] font-semibold text-sky-100/60 truncate">{r.title}</span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <Gauge size={12} className="text-sky-200/60 shrink-0" />
                    <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${speed * 100}%`, background: levelInfo.color }} />
                    </div>
                  </div>
                </div>
                <span
                  className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: active ? r.colorTheme : 'transparent', border: `2px solid ${active ? r.colorTheme : 'rgba(255,255,255,0.25)'}` }}
                >
                  {active && <Check size={14} strokeWidth={3.5} className="text-slate-900" />}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* start */}
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onStart(selected)}
          className="mt-4 w-full flex items-center justify-center gap-2.5 rounded-full py-4 text-[18px] font-black text-slate-900 cursor-pointer shrink-0"
          style={{ background: 'linear-gradient(180deg, #ffd84d 0%, #f6b40e 100%)', boxShadow: '0 5px 0 #b07a06, 0 12px 26px rgba(245,180,14,0.35)' }}
        >
          <Play size={19} strokeWidth={2.8} fill="currentColor" />
          {t('arena.ai.start', 'Start Race')}
        </motion.button>
      </div>
    </div>
  );
}
