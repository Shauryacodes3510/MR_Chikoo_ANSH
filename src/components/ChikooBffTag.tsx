import React, { useId } from 'react';

interface ChikooBffTagProps {
  /** Rendered width/height in px */
  size?: number;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * "Chikoo's BFF" seal. Pure SVG (no external assets) so it renders
 * identically on screen, in the downloaded PNG, and on the share image.
 */
export const ChikooBffTag: React.FC<ChikooBffTagProps> = ({ size = 120, className, style }) => {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const gold = `bffGold${uid}`;
  const purple = `bffPurple${uid}`;
  const arcTop = `bffArcTop${uid}`;
  const arcBottom = `bffArcBottom${uid}`;

  // Scalloped edge: 22 small circles around the rim
  const scallops = Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2;
    return { cx: 100 + Math.cos(a) * 88, cy: 100 + Math.sin(a) * 88 };
  });

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={className}
      style={style}
      role="img"
      aria-label="Chikoo's BFF"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={gold} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFD35A" />
          <stop offset="1" stopColor="#F59E0B" />
        </linearGradient>
        <linearGradient id={purple} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8B5CF6" />
          <stop offset="1" stopColor="#4C1D95" />
        </linearGradient>
        {/* top arc: left -> right over the top */}
        <path id={arcTop} d="M 40 100 A 60 60 0 0 1 160 100" fill="none" />
        {/* bottom arc: left -> right under the bottom (text reads upright) */}
        <path id={arcBottom} d="M 30 100 A 70 70 0 0 0 170 100" fill="none" />
      </defs>

      {/* gold seal */}
      <circle cx="100" cy="100" r="88" fill={`url(#${gold})`} />
      {scallops.map((s, i) => (
        <circle key={i} cx={s.cx} cy={s.cy} r="11" fill={`url(#${gold})`} />
      ))}

      {/* purple face */}
      <circle cx="100" cy="100" r="76" fill={`url(#${purple})`} stroke="#FFF7D6" strokeWidth="3" />

      {/* top text */}
      <text fill="#FFE9A8" fontFamily="Nunito, Inter, system-ui, sans-serif" fontWeight="900" fontSize="16" letterSpacing="2.6">
        <textPath href={`#${arcTop}`} startOffset="50%" textAnchor="middle">
          CHIKOO’S
        </textPath>
      </text>

      {/* BFF */}
      <text
        x="100"
        y="117"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Nunito, Inter, system-ui, sans-serif"
        fontWeight="900"
        fontSize="54"
        letterSpacing="1"
      >
        BFF
      </text>

      {/* heart */}
      <path
        d="M100 146 C 92 138, 84 134, 84 127 C 84 122, 88 119, 92 119 C 95 119, 98 121, 100 124 C 102 121, 105 119, 108 119 C 112 119, 116 122, 116 127 C 116 134, 108 138, 100 146 Z"
        transform="translate(0 3)"
        fill="#FF6B9A"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeLinejoin="round"
      />

      {/* bottom text */}
      <text fill="#FFE9A8" fontFamily="Nunito, Inter, system-ui, sans-serif" fontWeight="800" fontSize="12.5" letterSpacing="2.4">
        <textPath href={`#${arcBottom}`} startOffset="50%" textAnchor="middle">
          BEST FRIEND FOREVER
        </textPath>
      </text>

    </svg>
  );
};

export default ChikooBffTag;
