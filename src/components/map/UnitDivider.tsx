import { memo } from 'react';
import { Check, Lock } from 'lucide-react';
import { COMING_SOON_ICON, type UnitDividerTheme, type UnitStatus } from '../../lib/unitThemes';

interface UnitDividerProps {
  unitNumber: number;
  title?: string | null;
  status: UnitStatus;
  theme: UnitDividerTheme;
  unitLabel?: string;
  comingSoonLabel?: string;
}

/** "Unit 2: The Dark Cave" / "Module 2 - X" -> "The Dark Cave" */
const cleanTitle = (t?: string | null) =>
  String(t || '').replace(/^\s*(unit|module)\s*\d+\s*[:.\-–—]?\s*/i, '').trim();

/** Capsule with the unit's icon, number and title, between two fading lines. Spacing is up to the caller. */
const UnitDivider = memo(function UnitDivider({
  unitNumber, title, status, theme, unitLabel = 'Unit', comingSoonLabel = 'Coming Soon',
}: UnitDividerProps) {
  const name = cleanTitle(title);
  const isLocked = status === 'locked';
  const isComingSoon = status === 'coming_soon';
  const accentOpacity = isLocked ? 0.55 : 1;

  const line = (direction: 'right' | 'left') => (
    <span
      className="flex-1 min-w-0 h-[1.5px]"
      style={{ background: `linear-gradient(to ${direction}, transparent, ${theme.border})`, opacity: accentOpacity }}
    />
  );
  const diamond = (
    <span
      className="shrink-0 w-[7px] h-[7px] rotate-45 rounded-[1px]"
      style={{ backgroundColor: theme.diamond, opacity: accentOpacity }}
    />
  );

  return (
    <div
      className="relative z-20 w-full px-2 flex items-center gap-2 select-none pointer-events-none"
      data-unit-divider={status}
    >
      {line('right')}
      {diamond}
      <div
        className="max-w-[85%] min-h-[60px] rounded-[30px] px-4 py-2 flex items-center gap-3"
        style={{
          backgroundColor: `${theme.background}E6`,
          border: `1.5px solid ${theme.border}${isLocked ? '8C' : ''}`,
          boxShadow: '0 4px 10px rgba(0,0,0,0.28)',
        }}
      >
        <span className="relative shrink-0 w-[38px] h-[38px]">
          <img
            src={isComingSoon ? COMING_SOON_ICON : theme.icon}
            alt=""
            width={38}
            height={38}
            draggable={false}
            className="w-full h-full"
            style={isLocked ? { filter: 'saturate(0.55)' } : undefined}
          />
          {status === 'completed' && (
            <span className="absolute -bottom-1 -right-1.5 w-[18px] h-[18px] rounded-full bg-[#22C55E] border-[1.5px] border-white flex items-center justify-center">
              <Check className="w-2.5 h-2.5 text-white stroke-[4.5px]" />
            </span>
          )}
          {isLocked && (
            <span className="absolute -bottom-1 -right-1.5 w-[18px] h-[18px] rounded-full bg-slate-600 border-[1.5px] border-white flex items-center justify-center">
              <Lock className="w-2.5 h-2.5 text-white stroke-[3.5px]" />
            </span>
          )}
        </span>
        <span className="shrink-0 w-px h-8" style={{ backgroundColor: theme.border, opacity: 0.4 }} />
        <span className="min-w-0 text-left">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-[11px] leading-none font-extrabold uppercase tracking-[0.12em]" style={{ color: theme.label }}>
              {unitLabel} {unitNumber}
            </span>
            {isComingSoon && (
              <span className="text-[10px] leading-none font-extrabold uppercase rounded-[6px] px-[7px] py-[3px] bg-[#FFCA28] text-[#2B1B00]">
                {comingSoonLabel}
              </span>
            )}
            {isLocked && (
              <span className="text-[10px] leading-none font-extrabold uppercase rounded-[6px] px-[7px] py-[3px] bg-white/15 text-white">
                Locked
              </span>
            )}
          </span>
          {name && <span className="block mt-1 text-[16px] leading-tight font-extrabold text-white break-words">{name}</span>}
        </span>
      </div>
      {diamond}
      {line('left')}
    </div>
  );
});

export default UnitDivider;
