import React from 'react';

export type ChikooPose = 
  | 'waving' 
  | 'jumping' 
  | 'pointing' 
  | 'celebrating' 
  | 'running' 
  | 'encouraging' 
  | 'thinking' 
  | 'scholar';

interface ChikooMascotProps {
  pose?: ChikooPose;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  className?: string;
  animate?: boolean;
}

export const ChikooMascot: React.FC<ChikooMascotProps> = ({
  pose = 'waving',
  size = 'md',
  className = '',
  animate = true,
}) => {
  const sizeMap = {
    sm: 'w-16 h-16',
    md: 'w-24 h-24',
    lg: 'w-36 h-36',
    xl: 'w-48 h-48',
    hero: 'w-64 h-64 sm:w-80 sm:h-80 md:w-96 md:h-96',
  };

  const getAnimationClass = () => {
    if (!animate) return '';
    if (pose === 'jumping') return 'animate-bounce';
    if (pose === 'celebrating') return 'animate-wiggle';
    return 'animate-float';
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${sizeMap[size]} ${getAnimationClass()} ${className}`}
    >
      <svg
        viewBox="0 0 240 240"
        className="w-full h-full drop-shadow-md overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Soft ground shadow */}
        <ellipse cx="120" cy="220" rx="55" ry="10" fill="#172033" opacity="0.14" />

        {/* Brown Adventure Backpack (visible on back / side) */}
        <g id="chikoo-backpack">
          {/* Main backpack pouch */}
          <rect
            x="48"
            y="96"
            width="32"
            height="50"
            rx="12"
            fill="#92400E"
            stroke="#172033"
            strokeWidth="3.5"
          />
          {/* Backpack flap */}
          <path
            d="M48 108 C48 100 80 100 80 108 L80 120 C80 124 48 124 48 120 Z"
            fill="#B45309"
            stroke="#172033"
            strokeWidth="3"
          />
          {/* Gold buckle */}
          <rect x="60" y="116" width="8" height="7" rx="2" fill="#FBBC05" stroke="#172033" strokeWidth="2" />
          {/* Backpack Straps over shoulders */}
          <path
            d="M74 100 Q88 116 86 142"
            stroke="#78350F"
            strokeWidth="5"
            strokeLinecap="round"
            fill="none"
          />
          {/* Side compass / badge */}
          <circle cx="52" cy="132" r="5" fill="#FBBC05" stroke="#172033" strokeWidth="2" />
        </g>

        {/* Tail (Fluffy blue mascot tail with cream tip) */}
        <path
          d="M62 170 C42 165 34 145 42 135 C50 125 60 145 70 156"
          fill="#2563EB"
          stroke="#172033"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="40" cy="136" r="6" fill="#FFFDF5" stroke="#172033" strokeWidth="2.5" />

        {/* Chikoo Ears (Cute rounded fluffy blue ears with inner pink/cream) */}
        {/* Left Ear */}
        <ellipse cx="80" cy="54" rx="16" ry="22" transform="rotate(-20 80 54)" fill="#2563EB" stroke="#172033" strokeWidth="3.5" />
        <ellipse cx="80" cy="54" rx="9" ry="14" transform="rotate(-20 80 54)" fill="#FEF3C7" />

        {/* Right Ear */}
        <ellipse cx="160" cy="54" rx="16" ry="22" transform="rotate(20 160 54)" fill="#2563EB" stroke="#172033" strokeWidth="3.5" />
        <ellipse cx="160" cy="54" rx="9" ry="14" transform="rotate(20 160 54)" fill="#FEF3C7" />

        {/* Chikoo Main Head Tuft (Signature Blue Fur Tuft on top) */}
        <path
          d="M110 44 C115 22 135 24 130 42 C138 28 148 35 142 48"
          fill="#3B82F6"
          stroke="#172033"
          strokeWidth="3.5"
          strokeLinejoin="round"
        />

        {/* Main Body (Medium-blue fluffy body) */}
        <path
          d="M80 130 C70 148 70 185 86 200 C102 214 138 214 154 200 C170 185 170 148 160 130 Z"
          fill="#2563EB"
          stroke="#172033"
          strokeWidth="4"
          strokeLinejoin="round"
        />

        {/* Cream Belly Patch */}
        <ellipse cx="120" cy="168" rx="28" ry="32" fill="#FFFDF5" stroke="#172033" strokeWidth="2.5" />
        {/* Soft belly fluff line */}
        <path d="M114 155 Q120 160 126 155" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" />

        {/* Main Head (Medium-blue rounded character head) */}
        <ellipse
          cx="120"
          cy="92"
          rx="48"
          ry="44"
          fill="#2563EB"
          stroke="#172033"
          strokeWidth="4"
        />

        {/* Side Cheeks Fur Tufts */}
        <path d="M72 96 C64 96 66 106 74 108" fill="#2563EB" stroke="#172033" strokeWidth="3" />
        <path d="M168 96 C176 96 174 106 166 108" fill="#2563EB" stroke="#172033" strokeWidth="3" />

        {/* Cream Muzzle */}
        <ellipse
          cx="120"
          cy="104"
          rx="26"
          ry="19"
          fill="#FFFDF5"
          stroke="#172033"
          strokeWidth="3"
        />

        {/* Nose (Cute dark rounded nose with highlight) */}
        <ellipse cx="120" cy="95" rx="6.5" ry="4.5" fill="#172033" />
        <circle cx="118.5" cy="93.5" r="1.5" fill="#FFFFFF" />

        {/* Mouth & Expression */}
        {pose === 'celebrating' || pose === 'jumping' ? (
          /* Joyful open happy mouth */
          <path
            d="M110 102 Q120 122 130 102 Z"
            fill="#EA4335"
            stroke="#172033"
            strokeWidth="3"
            strokeLinejoin="round"
          />
        ) : pose === 'thinking' ? (
          /* Thinking quizzical mouth */
          <ellipse cx="120" cy="107" rx="4" ry="3.5" fill="#172033" />
        ) : (
          /* Happy wide smile */
          <path
            d="M110 102 Q120 116 130 102"
            stroke="#172033"
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Eyes based on pose */}
        {pose === 'celebrating' ? (
          <>
            {/* Joyful curved eyes ^ ^ */}
            <path d="M96 86 Q106 74 114 86" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M126 86 Q134 74 144 86" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none" />
            <circle cx="90" cy="96" r="5" fill="#EA4335" opacity="0.35" />
            <circle cx="150" cy="96" r="5" fill="#EA4335" opacity="0.35" />
          </>
        ) : pose === 'thinking' ? (
          <>
            {/* Thinking looking up eyes */}
            <circle cx="106" cy="80" r="9" fill="#172033" />
            <circle cx="109" cy="77" r="3.5" fill="#FFFFFF" />
            <circle cx="134" cy="80" r="9" fill="#172033" />
            <circle cx="137" cy="77" r="3.5" fill="#FFFFFF" />
            {/* Raised eyebrow */}
            <path d="M98 68 Q106 63 114 68" stroke="#172033" strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M126 66 Q134 62 142 64" stroke="#172033" strokeWidth="3" strokeLinecap="round" fill="none" />
          </>
        ) : pose === 'scholar' ? (
          <>
            {/* Smart glasses + glint */}
            <rect x="90" cy="72" width="26" height="22" rx="7" fill="#FFFFFF" fillOpacity="0.4" stroke="#172033" strokeWidth="3.5" />
            <rect x="124" cy="72" width="26" height="22" rx="7" fill="#FFFFFF" fillOpacity="0.4" stroke="#172033" strokeWidth="3.5" />
            <line x1="116" y1="83" x2="124" y2="83" stroke="#172033" strokeWidth="3.5" />
            <circle cx="103" cy="83" r="6" fill="#172033" />
            <circle cx="137" cy="83" r="6" fill="#172033" />
          </>
        ) : (
          <>
            {/* Large expressive dark eyes with double reflection glints */}
            <ellipse cx="104" cy="82" rx="9" ry="12" fill="#172033" />
            <circle cx="107" cy="78" r="4" fill="#FFFFFF" />
            <circle cx="102" cy="87" r="1.8" fill="#FFFFFF" />

            <ellipse cx="136" cy="82" rx="9" ry="12" fill="#172033" />
            <circle cx="139" cy="78" r="4" fill="#FFFFFF" />
            <circle cx="134" cy="87" r="1.8" fill="#FFFFFF" />

            {/* Cheerful blush */}
            <circle cx="88" cy="95" r="5" fill="#FBBC05" opacity="0.6" />
            <circle cx="152" cy="95" r="5" fill="#FBBC05" opacity="0.6" />
          </>
        )}

        {/* Legs & Cute adventure boots */}
        {/* Left Foot */}
        <path d="M92 195 L88 214 C88 218 102 218 106 214 L104 195" fill="#2563EB" stroke="#172033" strokeWidth="3" />
        <ellipse cx="96" cy="214" rx="13" ry="7" fill="#FBBC05" stroke="#172033" strokeWidth="3" />

        {/* Right Foot */}
        <path d="M136 195 L134 214 C134 218 148 218 152 214 L148 195" fill="#2563EB" stroke="#172033" strokeWidth="3" />
        <ellipse cx="144" cy="214" rx="13" ry="7" fill="#FBBC05" stroke="#172033" strokeWidth="3" />

        {/* Arms & Glowing Blue Star Wrist Badge */}
        {pose === 'pointing' && (
          <>
            {/* Left arm resting */}
            <path d="M78 136 C64 148 62 170 72 180" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="72" cy="180" r="9" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />
            
            {/* Right arm pointing forward/up */}
            <path d="M160 136 C180 125 198 100 206 82" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            {/* Hand pointing */}
            <circle cx="206" cy="82" r="10" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />
            {/* Glowing Star Wrist Badge */}
            <rect x="188" y="94" width="12" height="12" rx="4" fill="#3B82F6" stroke="#172033" strokeWidth="2" />
            <polygon points="194,96 196,100 200,100 197,103 198,107 194,105 190,107 191,103 188,100 192,100" fill="#FBBC05" />
          </>
        )}

        {pose === 'celebrating' || pose === 'jumping' && (
          <>
            {/* Both arms up high in the air! */}
            <path d="M78 130 C58 110 50 80 62 64" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="62" cy="62" r="10" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />

            <path d="M162 130 C182 110 190 80 178 64" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="178" cy="62" r="10" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />

            {/* Glowing Star Wrist Badge on right wrist */}
            <rect x="170" y="74" width="12" height="12" rx="4" fill="#3B82F6" stroke="#172033" strokeWidth="2" />
            <polygon points="176,76 178,80 182,80 179,83 180,87 176,85 172,87 173,83 170,80 174,80" fill="#FBBC05" />
          </>
        )}

        {pose === 'running' && (
          <>
            {/* Running forward motion */}
            <path d="M78 136 C60 148 54 165 64 175" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="64" cy="175" r="9" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />

            <path d="M160 136 C180 142 195 155 190 170" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="190" cy="170" r="10" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />

            {/* Glowing Star Wrist Badge */}
            <rect x="174" y="152" width="12" height="12" rx="4" fill="#3B82F6" stroke="#172033" strokeWidth="2" />
            <polygon points="180,154 182,158 186,158 183,161 184,165 180,163 176,165 177,161 174,158 178,158" fill="#FBBC05" />
          </>
        )}

        {pose === 'encouraging' && (
          <>
            {/* Left resting */}
            <path d="M78 136 C64 148 62 170 72 180" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="72" cy="180" r="9" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />

            {/* High five hand extended */}
            <path d="M160 136 C182 130 198 120 206 110" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="206" cy="110" r="11" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />
            {/* Sparkle energy */}
            <path d="M214 96 L220 90 M222 110 L230 110" stroke="#34A853" strokeWidth="2.5" strokeLinecap="round" />

            {/* Glowing Star Wrist Badge */}
            <rect x="188" y="118" width="12" height="12" rx="4" fill="#3B82F6" stroke="#172033" strokeWidth="2" />
            <polygon points="194,120 196,124 200,124 197,127 198,131 194,129 190,131 191,127 188,124 192,124" fill="#FBBC05" />
          </>
        )}

        {(pose === 'waving' || pose === 'thinking' || pose === 'scholar') && (
          <>
            {/* Left arm resting */}
            <path d="M78 136 C64 148 62 170 72 180" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="72" cy="180" r="9" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />

            {/* Right arm waving */}
            <path d="M160 136 C180 120 188 90 180 72" stroke="#2563EB" strokeWidth="12" strokeLinecap="round" />
            <circle cx="180" cy="70" r="10" fill="#FFFDF5" stroke="#172033" strokeWidth="3" />
            {/* Wave spark */}
            <path d="M192 60 L198 56 M194 74 L202 76" stroke="#FBBC05" strokeWidth="2.5" strokeLinecap="round" />

            {/* Glowing Star Wrist Badge */}
            <rect x="168" y="92" width="12" height="12" rx="4" fill="#3B82F6" stroke="#172033" strokeWidth="2" />
            <polygon points="174,94 176,98 180,98 177,101 178,105 174,103 170,105 171,101 168,98 172,98" fill="#FBBC05" />
          </>
        )}
      </svg>
    </div>
  );
};
