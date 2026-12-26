import { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../state';
import type { Rank } from '../backend/types';
import { Art, Avatar, Money, Page, Problem, Skeleton, Sparkles, cx } from '../ui';

export default function Ranks() {
  const { backend, data, onLive } = useApp();
  const [board, setBoard] = useState<Rank[] | null>(null);
  const [error, setError] = useState<unknown>(null);
  const load = useCallback(async () => {
    try { setBoard(await backend.rpc<Rank[]>('volunteer_leaderboard')); setError(null); } catch (err) { setError(err); }
  }, [backend]);
  useEffect(() => {
    void load();
    let soon = 0;
    const stop = onLive((e) => {
      if (e.type === 'totals' && !soon) soon = window.setTimeout(() => { soon = 0; void load(); }, backend.demo ? 50 : 700 + Math.random() * 1800);
    });
    return () => { stop(); window.clearTimeout(soon); };
  }, [backend, load, onLive]);

  const top = (n: number) => board?.[n - 1];
  return (
    <Page nav>
      <h1 className="text-[31px] font-extrabold tracking-tight">Ranks</h1>
      <p className="mt-1 text-center text-[20px] font-medium text-[#3d2f5c]">{data?.campaign.name}</p>
      {error && !board ? <Problem error={error} onRetry={load} /> : !board ? <Skeleton className="mt-4 h-[290px]" /> : (
        <>
          <section aria-label="Top three" className="relative mx-auto mt-3 h-[292px] w-full max-w-[350px]">
            <Sparkles at={[[82, 12, 17], [32, 56, 13], [65, 56, 13]]} />
            <Bits />
            <Podium />
            <Winner rank={top(1)} size={48} peach className="top-0 left-1/2 w-[46%] -translate-x-1/2" big />
            <Winner rank={top(2)} size={47} className="top-[88px] left-0 w-[33%]" />
            <Winner rank={top(3)} size={47} className="top-[88px] right-0 w-[33%]" />
          </section>
          <ol start={4} className="mt-5 flex flex-col gap-2">
            {board.slice(3).map((r) => (
              <motion.li layout="position" key={`${r.name}-${r.avatar_url}-${r.you ? 'you' : r.rank}`} transition={{ duration: 0.3 }}
                className={cx('flex min-h-[56px] items-center gap-3.5 rounded-[16px] border-[1.5px] px-3.5', r.you ? 'border-lav-deep bg-[#e6d2ff]' : 'border-line bg-white/70')}>
                <span className="min-w-[31px] text-[18px] font-bold">#{r.rank}</span>
                <Avatar name={r.name} url={r.avatar_url} size={43} peach={r.rank % 2 === 0} />
                <span className="min-w-0 flex-1 truncate text-[18px] font-bold">{r.name}{r.you && ' (You)'}</span>
                <Money paise={r.raised_paise} className="text-[18px] font-extrabold" />
              </motion.li>
            ))}
          </ol>
        </>
      )}
    </Page>
  );
}

function Winner({ rank, size, peach, big, className }: { rank?: Rank; size: number; peach?: boolean; big?: boolean; className: string }) {
  if (!rank) return null;
  return (
    <div className={cx('absolute flex flex-col items-center text-center', className)}>
      <span className="sr-only">Rank {rank.rank}</span>
      <Avatar name={rank.name} url={rank.avatar_url} size={size} peach={peach} />
      <span className="mt-1 max-w-full truncate text-[17px] leading-tight font-bold">{rank.name}{rank.you && ' (You)'}</span>
      <Money paise={rank.raised_paise} className={cx('leading-tight font-extrabold tracking-tight', big ? 'text-[23px]' : 'text-[19px]')} />
    </div>
  );
}

/** Soft purple blocks with the trophy standing on the middle one. */
const Podium = () => (
  <div aria-hidden className="absolute inset-x-[4%] bottom-0">
    <svg viewBox="0 0 320 90" className="w-full drop-shadow-[0_5px_7px_rgb(109_24_204/0.16)]">
      <defs>
        <linearGradient id="v-side" x2="0" y2="1"><stop stopColor="#b98aec" /><stop offset="1" stopColor="#9a5fdc" /></linearGradient>
        <linearGradient id="v-mid" x2="0" y2="1"><stop stopColor="#7a2bd6" /><stop offset="1" stopColor="#5a12b4" /></linearGradient>
      </defs>
      <path d="M8 22 18 13h84v75H8a7 7 0 0 1-7-7V29a7 7 0 0 1 7-7Z" fill="url(#v-side)" /><path d="M7 23 18 13a5 5 0 0 1 4-1h80v11Z" fill="#cda8f5" />
      <path d="M312 34 302 25h-84v63h94a7 7 0 0 0 7-7V41a7 7 0 0 0-7-7Z" fill="url(#v-side)" /><path d="M313 35 302 26a5 5 0 0 0-4-1h-80v10Z" fill="#cda8f5" />
      <path d="M92 14h136a6 6 0 0 1 6 6v63a7 7 0 0 1-7 7H93a7 7 0 0 1-7-7V20a6 6 0 0 1 6-6Z" fill="url(#v-mid)" />
      <path d="M88 15 98 4a8 8 0 0 1 6-3h112a8 8 0 0 1 6 3l10 11a3 3 0 0 1-2 3H90a3 3 0 0 1-2-3Z" fill="#8d43e2" />
      <g fill="#fff" fontFamily="var(--font-sans)" fontWeight="800" textAnchor="middle"><text x="45" y="64" fontSize="28">2</text><text x="160" y="63" fontSize="34">1</text><text x="277" y="70" fontSize="28">3</text></g>
    </svg>
    <Art name="trophy" className="absolute bottom-[91%] left-1/2 w-[37%] -translate-x-1/2" />
  </div>
);
const Bits = () => <>{([[27, 10, 24], [21, 19, 48], [77, 9, -28]] as const).map(([x, y, turn]) =>
  <span key={x} aria-hidden className="absolute h-3.5 w-2 rounded-[2px] bg-[#ffc23d]" style={{ left: `${x}%`, top: `${y}%`, transform: `rotate(${-turn}deg) skewY(12deg)` }} />)}</>;
