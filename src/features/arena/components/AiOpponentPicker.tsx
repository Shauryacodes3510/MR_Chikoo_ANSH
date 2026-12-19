import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Check, Gauge, Play } from 'lucide-react';
import { RivalProfile } from '../types/arena.types';
import { RIVAL_PROFILES } from '../constants/arena.constants';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { RivalAvatar, useMyBattleAvatar } from './ArenaAvatars';
import { leaderboardAvatar } from '../../../lib/leaderboardAvatar';

/**
 * "Race with AI" setup: pick a difficulty, then pick the character you want to race
 * (Jadoo, Minkuu, Chikoo...). The top shows you vs the chosen AI with its intro line.
 */

type Level = 'easy' | 'medium' | 'hard';

const LEVELS: { id: Level; label: string; hint: string; icon: string; color: string; dark: string }[] = [
  { id: 'easy', label: 'Easy', hint: 'Warm up', icon: '🌱', color: '#4ade80', dark: '#15803d' },
  { id: 'medium', label: 'Medium', hint: 'Real race', icon: '⚡', color: '#fbbf24', dark: '#b45309' },
  { id: 'hard', label: 'Hard', hint: 'Boss mode', icon: '🔥', color: '#f87171', dark: '#b91c1c' }
];

const SPEED_MIN = 100;
const SPEED_MAX = 220;

function rivalsFor(level: Level) {
  return RIVAL_PROFILES.filter(r => r.difficulty === level).sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0));
}

export default function AiOpponentPicker({
  initialRival,
  playerName,
  onBack,
  onStart
}: {
  initialRival: RivalProfile;
  playerName?: string;
  onBack: () => void;
  onStart: (rival: RivalProfile) => void;
}) {
  const { t } = useTranslation();
  const myAvatar = useMyBattleAvatar(playerName);
  const [myBroken, setMyBroken] = useState(false);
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
          className="absolute left-1/2 top-20 -translate-x-1/2 w-80 h-80 rounded-full blur-3xl"
          style={{ background: `${selected.colorTheme}40` }}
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
          <div className="flex flex-col leading-none">
            <h1 className="text-[21px] font-black tracking-tight">{t('arena.ai.title_race', 'Race with AI')}</h1>
            <span className="mt-1 text-[12px] font-bold text-sky-200/60">{t('arena.ai.subtitle', 'Pick a level and your rival')}</span>
          </div>
        </header>

        {/* You vs selected AI */}
        <div className="mt-4 flex items-end justify-center gap-4">
          <div className="flex flex-col items-center">
            <div
              className="w-[64px] h-[64px] rounded-full overflow-hidden bg-white"
              style={{ border: '3px solid #38bdf8', boxShadow: '0 0 16px rgba(56,189,248,0.45)' }}
            >
              {!myBroken ? (
                <img
                  src={myAvatar}
                  alt=""
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                  onError={() => setMyBroken(true)}
                />
              ) : (
                <img src={leaderboardAvatar(playerName)} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <span className="mt-1.5 text-[12px] font-black text-sky-100/80">{t('arena.duel.you', 'You')}</span>
          </div>

          <span
            className="mb-8 px-2.5 py-1 rounded-lg text-[14px] font-black italic text-slate-900"
            style={{ background: 'linear-gradient(180deg,#ffd84d,#f6b40e)', boxShadow: '0 3px 0 #b07a06' }}
          >
            VS
          </span>

          <AnimatePresence mode="wait">
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, scale: 0.8, y: 6 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ type: 'spring', stiffness: 380, damping: 26 }}
              className="flex flex-col items-center"
            >
              <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}>
                <RivalAvatar rival={selected} size={96} />
              </motion.div>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="text-[15px] font-black">{selected.name}</span>
                <span
                  className="px-1.5 py-0.5 rounded-md text-[11px] font-black tabular-nums text-slate-900"
                  style={{ background: levelInfo.color }}
                >
                  {selected.rating ?? '—'}
                </span>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={selected.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18 }}
            className="mx-auto mt-3 max-w-[310px] px-4 py-2.5 rounded-2xl text-center text-[13px] font-semibold text-sky-50/90 leading-snug"
            style={{ background: 'rgba(22,44,98,0.7)', border: `1px solid ${selected.colorTheme}66` }}
          >
            “{selected.quotes.intro}”
          </motion.div>
        </AnimatePresence>

        {/* difficulty */}
        <p className="mt-5 mb-2 text-[12px] font-black uppercase tracking-[0.14em] text-sky-200/60">
          {t('arena.ai.difficulty', 'Difficulty')}
        </p>
        <div className="grid grid-cols-3 gap-2.5">
          {LEVELS.map(l => {
            const active = l.id === level;
            return (
              <motion.button
                key={l.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => pickLevel(l.id)}
                className="relative rounded-2xl pt-2.5 pb-2 flex flex-col items-center cursor-pointer transition-colors"
                aria-pressed={active}
                style={
                  active
                    ? {
                        background: `linear-gradient(180deg, ${l.color}, ${l.dark})`,
                        border: `2px solid ${l.color}`,
                        boxShadow: `0 4px 0 ${l.dark}, 0 8px 18px ${l.color}40`
                      }
                    : {
                        background: 'rgba(22,44,98,0.55)',
                        border: '2px solid rgba(125,170,255,0.18)',
                        boxShadow: '0 4px 0 rgba(5,12,32,0.9)'
                      }
                }
              >
                <span className="text-[20px] leading-none">{l.icon}</span>
                <span className={`mt-1 block text-[14.5px] font-black ${active ? 'text-slate-900' : 'text-white'}`}>
                  {t(`arena.ai.level_${l.id}`, l.label)}
                </span>
                <span className={`block text-[10.5px] font-bold ${active ? 'text-slate-900/70' : 'text-sky-200/50'}`}>
                  {t(`arena.ai.level_${l.id}_hint`, l.hint)}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* AI list */}
        <p className="mt-5 mb-2 text-[12px] font-black uppercase tracking-[0.14em] text-sky-200/60">
          {t('arena.ai.opponent', 'Opponent')}
        </p>
        <div className="flex-1 min-h-0 overflow-y-auto -mx-1 px-1 pb-1 grid grid-cols-2 gap-2.5 content-start">
          {list.map(r => {
            const active = r.id === selected.id;
            const speed = Math.max(0.08, Math.min(1, (r.botBaseSpeed - SPEED_MIN) / (SPEED_MAX - SPEED_MIN)));
            return (
              <motion.button
                key={r.id}
                whileTap={{ scale: 0.97 }}
                onClick={() => pickRival(r)}
                className="relative flex flex-col items-center rounded-2xl px-2.5 pt-3 pb-2.5 text-center cursor-pointer"
                style={{
                  background: active ? `linear-gradient(180deg, ${r.colorTheme}38, rgba(22,44,98,0.9))` : 'rgba(22,44,98,0.55)',
                  border: `2px solid ${active ? r.colorTheme : 'rgba(125,170,255,0.18)'}`,
                  boxShadow: active ? `0 4px 0 ${r.colorTheme}99` : '0 4px 0 rgba(5,12,32,0.9)'
                }}
              >
                {active && (
                  <span
                    className="absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ background: r.colorTheme }}
                  >
                    <Check size={12} strokeWidth={3.5} className="text-slate-900" />
                  </span>
                )}
                <RivalAvatar rival={r} size={60} />
                <span className="mt-1.5 font-black text-[15px] leading-tight truncate max-w-full">{r.name}</span>
                <span className="text-[11px] font-semibold text-sky-100/60 truncate max-w-full">{r.title}</span>
                <div className="mt-2 w-full flex items-center gap-1.5">
                  <Gauge size={12} className="text-sky-200/60 shrink-0" />
                  <div className="h-1.5 flex-1 rounded-full bg-white/10 overflow-hidden">
                    <div className="h-full rounded-full" style={{ width: `${speed * 100}%`, background: levelInfo.color }} />
                  </div>
                  <span className="text-[11px] font-black tabular-nums text-sky-200/70">{r.rating ?? '—'}</span>
                </div>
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
          {t('arena.ai.race_with', 'Race with {name}', { name: selected.name })}
        </motion.button>
      </div>
    </div>
  );
}
