"use client";

interface GiftsMarqueeProps {
  onOpenTest: () => void;
}

const GIFTS = [
  {
    n: "MacBook Neo",
    c: "Grand Prize",
    i: "laptop",
    g: "from-slate-600 to-slate-900",
    big: true,
  },
  {
    n: "iPad",
    c: "Spotlight Gift",
    i: "tablet",
    g: "from-sky-400 to-blue-600",
    big: false,
  },
  {
    n: "boAt Headphones",
    c: "Spotlight Gift",
    i: "headphones",
    g: "from-rose-400 to-red-600",
    big: false,
  },
  {
    n: "Claude Pro",
    c: "AI Tool · 1 Month",
    l: "C",
    g: "from-orange-300 to-orange-500",
    big: false,
  },
  {
    n: "ChatGPT Plus",
    c: "AI Tool · 1 Month",
    l: "G",
    g: "from-emerald-400 to-teal-600",
    big: false,
  },
  {
    n: "Gamma Pro",
    c: "AI Tool · 1 Month",
    l: "γ",
    g: "from-fuchsia-400 to-purple-600",
    big: false,
  },
];

export default function GiftsMarquee({ onOpenTest }: GiftsMarqueeProps) {
  // Duplicate for seamless loop
  const marqueeCards = [...GIFTS, ...GIFTS, ...GIFTS];

  return (
    // TODO(ansh): rewards must say "coming soon" until the reward rules are final (honesty rule 2).
    // Visuals kept as-is for now; do not promise these prizes in SEO pages or schema.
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
                  } flex items-center justify-center text-white`}
                >
                  {x.i ? (
                    <svg className={`ico ${x.big ? "w-20 h-20" : "w-12 h-12"}`}>
                      <use href={`#i-${x.i}`} />
                    </svg>
                  ) : (
                    <span className="text-6xl font-black">{x.l}</span>
                  )}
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
        <p className="text-[11px] text-slate-500 mt-6 leading-relaxed">
          *T&amp;C apply. Rewards are given only after you learn with Mr Chikoo and clear
          the AI test as per score criteria, subject to eligibility and availability.
          Images are indicative. Chikoo reserves the right to modify or withdraw offers.
        </p>
      </div>
    </section>
  );
}
