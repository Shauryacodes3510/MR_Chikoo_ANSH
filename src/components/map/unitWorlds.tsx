import React, { memo } from 'react';

/**
 * Each unit's world on the adventure map (same order as the map art in lib/biomeImages):
 * Unit 1 jungle & river, Unit 2 crystal cave, Unit 3 forest trail, Unit 4 AI galaxy,
 * Unit 5 sky castles, Unit 6 snow. Drives the unit divider and the top header card colours.
 */
export type UnitWorld = 'jungle' | 'cave' | 'forest' | 'galaxy' | 'sky' | 'snow';
const WORLD_ORDER: UnitWorld[] = ['jungle', 'cave', 'forest', 'galaxy', 'sky', 'snow'];

export const getUnitWorld = (unitIdx: number): UnitWorld => WORLD_ORDER[Math.abs(unitIdx) % WORLD_ORDER.length];


/** "Unit 2: The Dark Cave" / "Module 2 - X" -> "The Dark Cave" */
const cleanTitle = (t?: string | null) =>
  String(t || '').replace(/^\s*(unit|module)\s*\d+\s*[:.\-–—]?\s*/i, '').trim();

/** Banner at the start of each unit on the map, styled like the map's top header card
 *  (same world colours): "UNIT N" + unit name on the left, lesson count or a lock on the right. */
export const UnitDivider = memo(function UnitDivider({
  unitNumber, title, lessonCount, locked = false,
}: { unitNumber: number; title?: string | null; lessonCount?: number; locked?: boolean }) {
  const th = getUnitHeaderTheme(unitNumber - 1);
  const name = cleanTitle(title);
  return (
    <div className="relative z-20 w-full px-4 mt-7 mb-4 select-none pointer-events-none">
      <div
        className="w-full rounded-2xl px-4 py-3 flex items-center gap-3"
        style={{ background: th.bg, border: th.border, boxShadow: th.shadow, opacity: locked ? 0.92 : 1 }}
      >
        <div className="flex-1 min-w-0 flex flex-col leading-none text-left">
          <span className={`text-[10.5px] font-black uppercase tracking-[0.18em] ${th.kicker}`}>Unit {unitNumber}</span>
          {name && <span className={`mt-1.5 text-[16px] font-black truncate ${th.title}`}>{name}</span>}
        </div>
        {(locked || !!lessonCount) && <span className={`w-px self-stretch ${th.divider}`} />}
        {locked ? (
          <svg viewBox="0 0 24 24" className={`w-5 h-5 shrink-0 ${th.title}`} fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" aria-label="Locked">
            <rect x="4" y="11" width="16" height="10" rx="2.5" />
            <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
          </svg>
        ) : lessonCount ? (
          <span className={`shrink-0 flex flex-col items-center leading-none ${th.title}`}>
            <span className="text-[16px] font-black tabular-nums">{lessonCount}</span>
            <span className={`mt-1 text-[9px] font-black uppercase tracking-[0.14em] ${th.kicker}`}>Lessons</span>
          </span>
        ) : null}
      </div>
    </div>
  );
});

export interface UnitHeaderTheme {
  bg: string; border: string; shadow: string;
  kicker: string; title: string; divider: string; notes: string; notesHover: string;
}

/** Colours of the map's top header card for the unit currently on screen. */
export const getUnitHeaderTheme = (unitIdx: number): UnitHeaderTheme => {
  switch (getUnitWorld(unitIdx)) {
    case 'cave':
      return {
        bg: 'linear-gradient(135deg, rgba(109, 40, 217, 0.96), rgba(55, 48, 163, 0.95))',
        border: '1px solid rgba(196, 181, 253, 0.55)',
        shadow: 'inset 0 1.5px 3px rgba(255, 255, 255, 0.35), 0 5px 0 rgba(30, 27, 75, 0.85), 0 14px 30px rgba(76, 29, 149, 0.35)',
        kicker: 'text-violet-200', title: 'text-white', divider: 'bg-white/20', notes: 'text-white', notesHover: 'hover:bg-white/10',
      };
    case 'forest':
      return {
        bg: 'linear-gradient(135deg, rgba(253, 224, 71, 0.97), rgba(132, 204, 22, 0.94))',
        border: '1px solid rgba(236, 252, 203, 0.8)',
        shadow: 'inset 0 1.5px 3px rgba(255, 255, 255, 0.8), 0 5px 0 rgba(63, 98, 18, 0.7), 0 14px 30px rgba(101, 163, 13, 0.3)',
        kicker: 'text-lime-900/80', title: 'text-lime-950', divider: 'bg-lime-900/20', notes: 'text-lime-950', notesHover: 'hover:bg-lime-900/10',
      };
    case 'galaxy':
      return {
        bg: 'linear-gradient(135deg, rgba(147, 51, 234, 0.96), rgba(219, 39, 119, 0.93))',
        border: '1px solid rgba(244, 199, 255, 0.5)',
        shadow: 'inset 0 1.5px 3px rgba(255, 255, 255, 0.35), 0 5px 0 rgba(88, 28, 135, 0.85), 0 14px 30px rgba(147, 51, 234, 0.35)',
        kicker: 'text-fuchsia-100', title: 'text-white', divider: 'bg-white/20', notes: 'text-white', notesHover: 'hover:bg-white/10',
      };
    case 'sky':
      return {
        bg: 'linear-gradient(135deg, rgba(56, 189, 248, 0.96), rgba(2, 132, 199, 0.94))',
        border: '1px solid rgba(224, 242, 254, 0.6)',
        shadow: 'inset 0 1.5px 3px rgba(255, 255, 255, 0.45), 0 5px 0 rgba(7, 89, 133, 0.8), 0 14px 30px rgba(2, 132, 199, 0.3)',
        kicker: 'text-sky-100', title: 'text-white', divider: 'bg-white/20', notes: 'text-white', notesHover: 'hover:bg-white/10',
      };
    case 'snow':
      return {
        bg: 'linear-gradient(135deg, rgba(240, 249, 255, 0.97), rgba(125, 211, 252, 0.94))',
        border: '1px solid rgba(255, 255, 255, 0.85)',
        shadow: 'inset 0 1.5px 3px rgba(255, 255, 255, 0.9), 0 5px 0 rgba(3, 105, 161, 0.55), 0 14px 30px rgba(14, 165, 233, 0.25)',
        kicker: 'text-sky-900/75', title: 'text-sky-950', divider: 'bg-sky-900/20', notes: 'text-sky-950', notesHover: 'hover:bg-sky-900/10',
      };
    case 'jungle':
    default:
      return {
        bg: 'linear-gradient(135deg, rgba(16, 185, 129, 0.95), rgba(4, 120, 87, 0.92))',
        border: '1px solid rgba(255, 255, 255, 0.35)',
        shadow: 'inset 0 1.5px 3px rgba(255, 255, 255, 0.5), 0 5px 0 rgba(6, 78, 59, 0.7), 0 14px 30px rgba(4, 120, 87, 0.3)',
        kicker: 'text-emerald-100', title: 'text-white', divider: 'bg-black/20', notes: 'text-white', notesHover: 'hover:bg-white/10',
      };
  }
};
