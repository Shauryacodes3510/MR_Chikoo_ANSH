import { useState, type ReactNode } from 'react';
import { Clue, good, Tiles, useMisses, type Help, type TileItem } from '../kit';

export { Main, usePassAgain } from '../l01/shared';

/** The wallet: one big number. */
export const Coins = ({ n }: { n: number | string }) => (
  <p role="status" className="mx-auto rounded-full bg-amber-100 px-5 py-2 text-[20px] font-extrabold text-amber-950">💰 {n}<span className="sr-only"> coins</span></p>
);

/** One question in picture tiles. A wrong tap gives the next clue; a right tap moves on. */
export function PickOne({ id, items, answer, help, onRight, onWrong, solved, name = 'Choices' }: {
  id: string; items: TileItem[]; answer: string; help: Help; onRight: () => void; onWrong?: (id: string) => void; solved?: boolean; name?: string;
}) {
  const m = useMisses(id, help);
  const [wrong, setWrong] = useState<string | null>(null);
  const tap = (x: string) => {
    if (solved) return;
    if (x === answer) { setWrong(null); good(); onRight(); } else { setWrong(x); onWrong?.(x); m.miss(); }
  };
  return <div><Tiles name={name} items={items} right={solved ? answer : null} wrong={wrong} onPick={tap} />{!solved && <Clue m={m} />}</div>;
}

/** Picture tiles that go in and out. A tile taken out turns faint; with `adding` it looks ready to be picked. */
export function InOutTiles({ adding, items, on, onToggle, name }: { adding?: boolean; items: TileItem[]; on: string[]; onToggle: (id: string) => void; name: string }) {
  return (
    <div role="group" aria-label={name} className="grid grid-cols-2 gap-3">
      {items.map(o => {
        const isOn = on.includes(o.id);
        return (
          <button key={o.id} type="button" aria-pressed={isOn} onClick={() => onToggle(o.id)}
            className={`relative flex min-h-[104px] flex-col items-center justify-center gap-1.5 rounded-2xl border-2 px-1.5 py-3 text-center text-[14.5px] font-extrabold leading-tight transition-transform active:translate-y-[2px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500 ${isOn
              ? 'border-violet-400 bg-white text-slate-700 shadow-[0_3px_0_#ddd6fe] dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]'
              : adding ? 'border-slate-200 bg-white text-slate-700 shadow-[0_3px_0_#e2e8f0] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a]'
              : 'border-dashed border-slate-300 text-slate-400 dark:border-slate-600 dark:text-slate-400'}`}>
            <span aria-hidden className={`text-[34px] leading-none ${isOn || adding ? '' : 'opacity-40 grayscale'}`}>{o.emoji}</span>
            <span>{o.label}</span>
            {o.sub && <span className="text-[12px] font-bold text-slate-500 dark:text-slate-400">{o.sub}</span>}
            {isOn && <span aria-hidden className="absolute right-2.5 top-1.5 text-[14px] text-violet-600 dark:text-violet-300">✓</span>}
          </button>
        );
      })}
    </div>
  );
}

/** Up to three finished checks, one short line each. */
export const Passed = ({ rows }: { rows: { id: string; emoji: string; text: ReactNode }[] }) => (
  <ul role="status" className="grid gap-3">
    {rows.map(r => (
      <li key={r.id} className="flex min-h-[60px] items-center gap-3 rounded-2xl bg-emerald-50 px-4 text-[15px] font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">
        <span aria-hidden className="text-[26px]">{r.emoji}</span><span className="min-w-0 flex-1">{r.text}</span><span aria-label="pass">✅</span>
      </li>
    ))}
  </ul>
);
