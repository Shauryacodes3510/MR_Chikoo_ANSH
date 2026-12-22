"use client";

interface GiftsMarqueeProps {
  onOpenTest: () => void;
}

/* ------------------------------------------------------------------ */
/* Prize illustrations: generic flat devices in Chikoo style (no brand */
/* logos). Flat fills only, no SVG ids, so the 3× marquee copies are    */
/* safe. Each fills the card's coloured area (viewBox 200×128).         */
/* ------------------------------------------------------------------ */

type ArtKind = "laptop" | "tablet" | "headphones" | "robot" | "chat" | "slides";

/** 4-point sparkle centred on (x, y). */
function Sparkle({ x, y, s, fill = "#FDE68A" }: { x: number; y: number; s: number; fill?: string }) {
  return (
    <path
      d={`M${x} ${y - s} Q${x} ${y} ${x + s} ${y} Q${x} ${y} ${x} ${y + s} Q${x} ${y} ${x - s} ${y} Q${x} ${y} ${x} ${y - s} Z`}
      fill={fill}
    />
  );
}

function LaptopArt() {
  return (
    <>
      <ellipse cx="100" cy="117" rx="82" ry="6" fill="#000" opacity="0.25" />
      {/* lid */}
      <rect x="38" y="14" width="124" height="86" rx="9" fill="#E2E8F0" />
      <rect x="45" y="21" width="110" height="72" rx="4" fill="#1E3A8A" />
      {/* wallpaper */}
      <circle cx="68" cy="74" r="18" fill="#3B82F6" />
      <circle cx="136" cy="42" r="18" fill="#8B5CF6" />
      <circle cx="138" cy="80" r="11" fill="#F59E0B" />
      {/* app window */}
      <rect x="66" y="34" width="62" height="40" rx="5" fill="#fff" />
      <rect x="66" y="34" width="62" height="8" rx="4" fill="#BFDBFE" />
      <circle cx="71" cy="38" r="1.6" fill="#F87171" />
      <circle cx="76" cy="38" r="1.6" fill="#FBBF24" />
      <circle cx="81" cy="38" r="1.6" fill="#34D399" />
      <rect x="72" y="48" width="34" height="4" rx="2" fill="#1E3A8A" />
      <rect x="72" y="56" width="48" height="3" rx="1.5" fill="#CBD5E1" />
      <rect x="72" y="62" width="40" height="3" rx="1.5" fill="#CBD5E1" />
      <circle cx="100" cy="17.5" r="1.6" fill="#94A3B8" />
      {/* base */}
      <path d="M30 100 H170 L184 110 Q186 114 180 114 H20 Q14 114 16 110 Z" fill="#CBD5E1" />
      <rect x="86" y="100" width="28" height="4" rx="2" fill="#94A3B8" />
      <Sparkle x={26} y={30} s={7} />
      <Sparkle x={176} y={18} s={5} fill="#fff" />
      <Sparkle x={182} y={70} s={6} />
    </>
  );
}

function TabletArt() {
  return (
    <>
      <ellipse cx="100" cy="120" rx="52" ry="5" fill="#000" opacity="0.2" />
      <g transform="rotate(-8 100 64)">
        <rect x="56" y="8" width="88" height="112" rx="12" fill="#0F172A" />
        <rect x="62" y="14" width="76" height="100" rx="6" fill="#E0F2FE" />
        {/* header + app tiles */}
        <rect x="68" y="20" width="40" height="5" rx="2.5" fill="#0369A1" />
        <rect x="68" y="32" width="30" height="30" rx="7" fill="#F97316" />
        <rect x="102" y="32" width="30" height="30" rx="7" fill="#22C55E" />
        <rect x="68" y="66" width="30" height="30" rx="7" fill="#8B5CF6" />
        <rect x="102" y="66" width="30" height="30" rx="7" fill="#FACC15" />
        <circle cx="83" cy="47" r="7" fill="#fff" />
        <path d="M110 52 L117 40 L124 52 Z" fill="#fff" />
        <rect x="76" y="76" width="14" height="10" rx="2" fill="#fff" />
        <circle cx="117" cy="81" r="6" fill="#fff" opacity="0.9" />
        <rect x="86" y="103" width="28" height="4" rx="2" fill="#94A3B8" />
      </g>
      {/* stylus */}
      <g transform="rotate(28 158 70)">
        <rect x="154" y="30" width="9" height="74" rx="4.5" fill="#fff" />
        <path d="M154 104 L158.5 116 L163 104 Z" fill="#CBD5E1" />
        <rect x="154" y="30" width="9" height="10" rx="4.5" fill="#F97316" />
      </g>
      <Sparkle x={36} y={28} s={8} />
      <Sparkle x={30} y={92} s={5} fill="#fff" />
    </>
  );
}

function HeadphonesArt() {
  return (
    <>
      <ellipse cx="100" cy="120" rx="64" ry="5" fill="#000" opacity="0.2" />
      {/* headband */}
      <path d="M48 84 C48 22 152 22 152 84" fill="none" stroke="#1F2937" strokeWidth="13" strokeLinecap="round" />
      <path d="M62 50 C78 30 122 30 138 50" fill="none" stroke="#F9A8D4" strokeWidth="5" strokeLinecap="round" />
      {/* left cup */}
      <rect x="30" y="70" width="32" height="48" rx="15" fill="#111827" />
      <rect x="56" y="74" width="12" height="40" rx="6" fill="#FBBF24" />
      <circle cx="44" cy="94" r="7" fill="#F43F5E" />
      {/* right cup */}
      <rect x="138" y="70" width="32" height="48" rx="15" fill="#111827" />
      <rect x="132" y="74" width="12" height="40" rx="6" fill="#FBBF24" />
      <circle cx="156" cy="94" r="7" fill="#F43F5E" />
      {/* music notes */}
      <g fill="#fff">
        <circle cx="92" cy="86" r="6" />
        <rect x="96" y="58" width="3.5" height="28" rx="1.5" />
        <path d="M96 58 L112 54 L112 62 L99.5 65 Z" />
        <circle cx="108" cy="100" r="4.5" opacity="0.85" />
        <rect x="111" y="82" width="3" height="18" rx="1.5" opacity="0.85" />
      </g>
      <Sparkle x={24} y={34} s={7} />
      <Sparkle x={178} y={30} s={6} fill="#fff" />
    </>
  );
}

function RobotArt() {
  return (
    <>
      <ellipse cx="88" cy="121" rx="48" ry="5" fill="#000" opacity="0.2" />
      {/* antenna */}
      <rect x="85" y="14" width="4" height="16" rx="2" fill="#fff" />
      <circle cx="87" cy="13" r="6" fill="#FDE68A" />
      {/* head */}
      <rect x="50" y="28" width="74" height="58" rx="18" fill="#fff" />
      <rect x="42" y="48" width="10" height="20" rx="5" fill="#FFEDD5" />
      <rect x="122" y="48" width="10" height="20" rx="5" fill="#FFEDD5" />
      <rect x="60" y="40" width="54" height="32" rx="12" fill="#7C2D12" />
      <circle cx="75" cy="56" r="6" fill="#FDBA74" />
      <circle cx="99" cy="56" r="6" fill="#FDBA74" />
      <path d="M78 77 Q87 83 96 77" fill="none" stroke="#EA580C" strokeWidth="3" strokeLinecap="round" />
      {/* body */}
      <rect x="62" y="88" width="50" height="30" rx="12" fill="#FFEDD5" />
      <circle cx="87" cy="103" r="6" fill="#F97316" />
      {/* speech bubble */}
      <path d="M134 22 H178 Q186 22 186 30 V52 Q186 60 178 60 H150 L140 70 L142 60 H134 Q126 60 126 52 V30 Q126 22 134 22 Z" fill="#fff" />
      <circle cx="144" cy="41" r="3.5" fill="#F97316" />
      <circle cx="156" cy="41" r="3.5" fill="#F97316" />
      <circle cx="168" cy="41" r="3.5" fill="#F97316" />
      <Sparkle x={24} y={40} s={8} />
      <Sparkle x={170} y={96} s={7} fill="#fff" />
    </>
  );
}

function ChatArt() {
  return (
    <>
      <ellipse cx="100" cy="121" rx="50" ry="5" fill="#000" opacity="0.2" />
      {/* phone */}
      <rect x="58" y="8" width="84" height="112" rx="14" fill="#064E3B" />
      <rect x="63" y="13" width="74" height="102" rx="10" fill="#ECFDF5" />
      <rect x="88" y="17" width="24" height="4" rx="2" fill="#064E3B" />
      {/* chat bubbles */}
      <rect x="69" y="28" width="46" height="14" rx="7" fill="#A7F3D0" />
      <rect x="85" y="48" width="46" height="20" rx="8" fill="#10B981" />
      <rect x="91" y="54" width="30" height="3" rx="1.5" fill="#fff" />
      <rect x="91" y="60" width="20" height="3" rx="1.5" fill="#fff" />
      <rect x="69" y="74" width="52" height="14" rx="7" fill="#A7F3D0" />
      {/* input bar */}
      <rect x="69" y="98" width="62" height="11" rx="5.5" fill="#fff" />
      <circle cx="125" cy="103.5" r="4" fill="#10B981" />
      <Sparkle x={158} y={34} s={12} />
      <Sparkle x={42} y={60} s={8} fill="#fff" />
      <Sparkle x={168} y={90} s={6} fill="#fff" />
    </>
  );
}

function SlidesArt() {
  return (
    <>
      <ellipse cx="100" cy="121" rx="66" ry="5" fill="#000" opacity="0.2" />
      {/* back slide */}
      <g transform="rotate(-7 100 64)">
        <rect x="44" y="20" width="112" height="72" rx="8" fill="#F5D0FE" />
      </g>
      {/* front slide */}
      <rect x="38" y="30" width="124" height="80" rx="9" fill="#fff" />
      <rect x="48" y="40" width="54" height="6" rx="3" fill="#7E22CE" />
      <rect x="48" y="51" width="36" height="4" rx="2" fill="#D8B4FE" />
      {/* bar chart */}
      <rect x="52" y="82" width="12" height="18" rx="2" fill="#E879F9" />
      <rect x="70" y="72" width="12" height="28" rx="2" fill="#C026D3" />
      <rect x="88" y="64" width="12" height="36" rx="2" fill="#7E22CE" />
      {/* pie */}
      <circle cx="132" cy="80" r="18" fill="#FDE68A" />
      <path d="M132 80 L132 62 A18 18 0 0 1 150 80 Z" fill="#F59E0B" />
      <path d="M132 80 L150 80 A18 18 0 0 1 124 96 Z" fill="#E879F9" />
      <Sparkle x={168} y={24} s={10} />
      <Sparkle x={26} y={50} s={6} fill="#fff" />
    </>
  );
}

const ART: Record<ArtKind, () => React.JSX.Element> = {
  laptop: LaptopArt,
  tablet: TabletArt,
  headphones: HeadphonesArt,
  robot: RobotArt,
  chat: ChatArt,
  slides: SlidesArt,
};

function PrizeArt({ kind }: { kind: ArtKind }) {
  const Art = ART[kind];
  return (
    <svg
      viewBox="0 0 200 128"
      className="w-full h-full"
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <Art />
    </svg>
  );
}

const GIFTS: { n: string; c: string; art: ArtKind; g: string; big: boolean }[] = [
  {
    n: "MacBook Neo",
    c: "Grand Prize",
    art: "laptop",
    g: "from-slate-600 to-slate-900",
    big: true,
  },
  {
    n: "iPad",
    c: "Spotlight Gift",
    art: "tablet",
    g: "from-sky-400 to-blue-600",
    big: false,
  },
  {
    n: "boAt Headphones",
    c: "Spotlight Gift",
    art: "headphones",
    g: "from-rose-400 to-red-600",
    big: false,
  },
  {
    n: "Claude Pro",
    c: "AI Tool · 1 Month",
    art: "robot",
    g: "from-orange-300 to-orange-500",
    big: false,
  },
  {
    n: "ChatGPT Plus",
    c: "AI Tool · 1 Month",
    art: "chat",
    g: "from-emerald-400 to-teal-600",
    big: false,
  },
  {
    n: "Gamma Pro",
    c: "AI Tool · 1 Month",
    art: "slides",
    g: "from-fuchsia-400 to-purple-600",
    big: false,
  },
];

export default function GiftsMarquee({ onOpenTest }: GiftsMarqueeProps) {
  // Duplicate for seamless loop
  const marqueeCards = [...GIFTS, ...GIFTS, ...GIFTS];

  return (
    <section id="gifts" className="bg-[#E2F0E5] pt-28 pb-24 lg:pb-32 overflow-hidden">
      <div className="max-w-3xl mx-auto px-6 text-center mb-14">
        <div className="inline-flex items-center gap-2 bg-amber-300 text-slate-900 font-black text-xs sm:text-sm px-4 py-1.5 rounded-full mb-5 shadow">
          FREE TEST · CHANCE TO WIN
        </div>
        <h2 className="text-4xl sm:text-5xl font-black leading-[1.1] text-slate-900">
          Clear the test. <span className="text-blue-600">Win these</span> 🎁
        </h2>
        <p className="text-lg text-slate-600 mt-4">
          Every certified learner also gets{" "}
          <b className="text-slate-900">pre-access to Mr Chikoo</b>.
        </p>
      </div>

      {/* Tilted strip */}
      <div className="gift-band relative -mx-[5%] w-[110%] -rotate-2 bg-[#1A3673] py-10 shadow-2xl">
        <div className="marquee">
          <div className="marquee-track">
            {marqueeCards.map((x, idx) => (
              <div
                key={idx}
                className={`marquee-item relative bg-white rounded-3xl p-3 shadow-xl text-center ${
                  x.big ? "w-72 ring-4 ring-amber-300" : "w-56"
                }`}
              >
                {x.big && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-300 text-slate-900 text-xs font-black px-4 py-1 rounded-full shadow whitespace-nowrap z-10">
                    GRAND PRIZE
                  </span>
                )}
                <div
                  className={`${
                    x.big ? "h-44" : "h-32"
                  } rounded-2xl bg-gradient-to-br ${
                    x.g
                  } flex items-center justify-center overflow-hidden p-2`}
                >
                  <PrizeArt kind={x.art} />
                </div>
                <h3
                  className={`font-extrabold text-slate-900 mt-3 ${
                    x.big ? "text-2xl" : "text-lg"
                  }`}
                >
                  {x.n}
                </h3>
                <div className="text-xs font-semibold text-slate-500 mb-2">
                  {x.c}
                </div>
                <span className="inline-block bg-emerald-500 text-white text-[10px] font-black tracking-wide px-3 py-1 rounded-full">
                  CHANCE TO WIN
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Ticker banner */}
      <div className="relative -mx-[5%] w-[110%] rotate-1 bg-amber-300 py-3 mt-10 shadow-lg overflow-hidden">
        <div className="ticker-track font-black text-slate-900 tracking-wide">
          {marqueeCards.map((x, idx) => (
            <span key={idx} className="flex items-center">
              <span className="mx-6">🎁 WIN {x.n.toUpperCase()}</span>
              <span>✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-6 text-center mt-14">
        <button
          onClick={onOpenTest}
          className="px-9 py-4 rounded-full bg-[#1A3673] hover:bg-[#1E3A8A] text-white font-extrabold text-lg shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
        >
          Start the Free Test
        </button>
        <p id="prize-rules" className="scroll-mt-[50vh] text-[11px] text-slate-500 mt-6 leading-relaxed">
          *T&amp;C apply. Rewards are given only after you learn with Mr Chikoo and clear
          the AI test as per score criteria, subject to eligibility and availability.
          Images are indicative. Chikoo reserves the right to modify or withdraw offers.
        </p>
      </div>
    </section>
  );
}
