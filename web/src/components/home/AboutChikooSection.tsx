import { Bush, Sparks, ui } from "./ui";

const POINTS = [
  { label: "Learn AI", icon: "/landing/i-world.webp" },
  { label: "Practice & Test", icon: "/landing/i-quest.webp" },
  { label: "Get Certified", icon: "/landing/i-trophy.webp" },
  { label: "Win Rewards", icon: "/landing/i-gift.webp" },
];

export default function AboutChikooSection() {
  return (
    <section id="about" aria-labelledby="about-title" className="py-12 sm:py-16">
      <div className={`${ui.wrap} grid items-center gap-8 md:grid-cols-[0.85fr_1.15fr]`}>
        <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[360px]">
          <Bush className="-bottom-2 -left-6 w-40 sm:w-48" />
          <Bush flip className="-bottom-2 -right-6 w-36 sm:w-44" />
          <img
            src="/landing/chikoo-wave.webp"
            alt="Mr Chikoo waving hello"
            width={513}
            height={486}
            loading="lazy"
            decoding="async"
            className="relative w-full"
          />
        </div>

        <div className="text-center md:text-left">
          <h2
            id="about-title"
            className={`flex items-center justify-center gap-2 font-heading text-[26px] font-extrabold leading-tight sm:text-[34px] md:justify-start ${ui.ink}`}
          >
            What is Chikoo?
            <Sparks flip />
          </h2>
          <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
            Mr Chikoo (Chikoo AI Learning Adventure) is a fun and safe learning platform for kids and teens to explore,
            learn and use AI. It makes AI simple, practical and exciting — with free lessons, hands-on tools, a fun
            test, a Chikoo AI certificate and a chance to win real rewards.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {POINTS.map((p) => (
              <li key={p.label} className={`${ui.card} flex flex-col items-center gap-1.5 px-2 py-3`}>
                <img src={p.icon} alt="" width={192} height={192} loading="lazy" decoding="async" className="h-10 w-10" />
                <span className={`text-center text-xs font-extrabold sm:text-sm ${ui.ink}`}>{p.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
