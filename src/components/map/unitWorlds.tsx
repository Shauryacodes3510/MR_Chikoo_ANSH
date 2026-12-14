import React, { memo } from 'react';

/**
 * Each unit's world on the adventure map (same order as the map art in lib/biomeImages):
 * Unit 1 jungle & river, Unit 2 crystal cave, Unit 3 forest trail, Unit 4 AI galaxy,
 * Unit 5 sky castles, Unit 6 snow. Drives the unit divider and the top header card colours.
 */
export type UnitWorld = 'jungle' | 'cave' | 'forest' | 'galaxy' | 'sky' | 'snow';
const WORLD_ORDER: UnitWorld[] = ['jungle', 'cave', 'forest', 'galaxy', 'sky', 'snow'];

export const getUnitWorld = (unitIdx: number): UnitWorld => WORLD_ORDER[Math.abs(unitIdx) % WORLD_ORDER.length];

const WORLD_STYLE: Record<UnitWorld, { pill: string; edge: string; text: string; icon: string }> = {
  jungle: { pill: 'linear-gradient(135deg,#22c55e,#15803d)', edge: '#14532d', text: '#ffffff', icon: '🌴' },
  cave: { pill: 'linear-gradient(135deg,#7c3aed,#3730a3)', edge: '#1e1b4b', text: '#ffffff', icon: '💎' },
  forest: { pill: 'linear-gradient(135deg,#facc15,#65a30d)', edge: '#3f6212', text: '#1a2e05', icon: '🐾' },
  galaxy: { pill: 'linear-gradient(135deg,#a855f7,#db2777)', edge: '#581c87', text: '#ffffff', icon: '🪐' },
  sky: { pill: 'linear-gradient(135deg,#38bdf8,#0284c7)', edge: '#075985', text: '#ffffff', icon: '☁️' },
  snow: { pill: 'linear-gradient(135deg,#e0f2fe,#7dd3fc)', edge: '#0369a1', text: '#0c4a6e', icon: '❄️' },
};

/** "Unit 2: The Dark Cave" / "Module 2 - X" -> "The Dark Cave" */
const cleanTitle = (t?: string | null) =>
  String(t || '').replace(/^\s*(unit|module)\s*\d+\s*[:.\-–—]?\s*/i, '').trim();

/** Divider at the start of each unit on the map: line — [icon UNIT N / title] — line. */
export const UnitDivider = memo(function UnitDivider({ unitNumber, title }: { unitNumber: number; title?: string | null }) {
  const st = WORLD_STYLE[getUnitWorld(unitNumber - 1)];
  const name = cleanTitle(title);
  const line = (dir: 'left' | 'right') => (
    <span
      className="h-[3px] flex-1 rounded-full"
      style={{
        background: `linear-gradient(${dir === 'left' ? 90 : 270}deg, rgba(255,255,255,0), rgba(255,255,255,0.9))`,
        boxShadow: '0 1px 3px rgba(0,0,0,0.35)',
      }}
    />
  );
  return (
    <div className="relative z-20 w-full px-3 mt-5 mb-2 flex items-center gap-2 select-none pointer-events-none">
      {line('left')}
      <div
        className="flex items-center gap-2 rounded-full pl-1 pr-4 py-1 max-w-[80%] min-w-0"
        style={{ background: st.pill, color: st.text, border: '2px solid rgba(255,255,255,0.9)', boxShadow: `0 4px 0 ${st.edge}, 0 8px 18px rgba(0,0,0,0.35)` }}
      >
        <span className="shrink-0 w-9 h-9 rounded-full grid place-items-center text-[19px]" style={{ background: 'rgba(255,255,255,0.92)', boxShadow: `inset 0 -2px 0 rgba(0,0,0,0.12)` }}>
          {st.icon}
        </span>
        <span className="flex flex-col min-w-0 leading-none text-left">
          <span className="text-[10px] font-black uppercase tracking-[0.18em] opacity-85">Unit {unitNumber}</span>
          {name && <span className="mt-0.5 text-[14px] font-black truncate" style={{ textShadow: st.text === '#ffffff' ? '0 1px 0 rgba(0,0,0,0.25)' : undefined }}>{name}</span>}
        </span>
      </div>
      {line('right')}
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
