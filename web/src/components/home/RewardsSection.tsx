import { Eyebrow, Sparks, ui } from "./ui";

const REWARDS = [
  { name: "MacBook", src: "/landing/reward-macbook.webp", w: 232, h: 141, tile: "from-[#E9E5FF] to-[#D6E4FF]", img: "w-[85%]" },
  { name: "iPad", src: "/landing/reward-ipad.webp", w: 284, h: 320, tile: "from-[#DDF1FF] to-[#E7F0FF]", img: "h-[78%] w-auto" },
  { name: "boAt Headphones", src: "/landing/reward-headphones.webp", w: 211, h: 320, tile: "from-[#FFE4E6] to-[#FFF1E6]", img: "h-[78%] w-auto" },
];

function Crown() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-3.5 w-3.5 shrink-0 text-[#B45309]" fill="currentColor">
      <path d="M3 8 L7.5 12 L12 5 L16.5 12 L21 8 L19 18 H5 Z" />
    </svg>
  );
}

export default function RewardsSection() {
  return (
    <section id="rewards" aria-labelledby="rewards-title" className="py-12 sm:py-16">
      <div className={ui.wrap}>
        <div className="relative mb-8 text-center sm:mb-10">
          <img
            src="/landing/chikoo-chest.webp"
            alt="Chikoo pointing at a treasure chest"
            width={640}
            height={449}
            loading="lazy"
            decoding="async"
            className="pointer-events-none absolute -top-6 left-0 hidden w-[180px] lg:block"
          />
          <Eyebrow className="mb-3">🎁 Rewards</Eyebrow>
          <h2
            id="rewards-title"
            className={`flex items-center justify-center gap-2 font-heading text-[26px] font-extrabold leading-tight sm:text-[34px] ${ui.ink}`}
          >
            <span>Win Amazing Rewards!</span>
            <Sparks flip />
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-slate-600 sm:text-base">
            Take the AI test and stand a chance to win these exciting prizes!
          </p>
        </div>

        <ul className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-4">
          {REWARDS.map((r) => (
            <li
              key={r.name}
              className={`${ui.card} group overflow-hidden p-2.5 transition duration-300 hover:-translate-y-1.5 hover:shadow-[0_18px_40px_-14px_rgba(30,64,175,0.35)]`}
            >
              <div className={`relative flex aspect-[4/3] items-center justify-center rounded-2xl bg-gradient-to-br ${r.tile}`}>
                <img
                  src={r.src}
                  alt={r.name}
                  width={r.w}
                  height={r.h}
                  loading="lazy"
                  decoding="async"
                  className={`${r.img} object-contain drop-shadow-[0_10px_12px_rgba(15,30,74,0.25)] transition duration-300 group-hover:scale-105`}
                />
              </div>
              <div className="-mt-4 flex justify-center">
                <span className="relative inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#FFE066] to-[#FBBF24] px-3 py-1 text-xs font-extrabold text-[#1E2A5A] shadow-md sm:text-sm">
                  <Crown />
                  {r.name}
                </span>
              </div>
            </li>
          ))}
          <li
            className={`${ui.card} flex flex-col items-center justify-center gap-2 p-4 text-center transition duration-300 hover:-translate-y-1.5`}
          >
            <img
              src="/landing/i-gift.webp"
              alt=""
              width={192}
              height={192}
              loading="lazy"
              decoding="async"
              className="h-16 w-16 sm:h-20 sm:w-20"
            />
            <p className={`font-heading text-base font-extrabold leading-tight sm:text-lg ${ui.ink}`}>
              <span className="text-[#2563EB]">+ More</span>
              <br />
              Exciting Rewards!
            </p>
          </li>
        </ul>

        <p className="mt-5 text-center text-xs font-medium text-slate-500">
          *Rewards are not guaranteed. Winners are selected from eligible participants as per the contest rules.
        </p>
      </div>
    </section>
  );
}
