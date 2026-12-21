import { signupUrl } from "@/lib/cta";
import { ui, Bush, Cloud, CheckDot, ArrowRight, PlayIcon, CertificateCard, Sparks } from "./ui";

const REWARDS = [
  { src: "/landing/reward-macbook.webp", w: 232, h: 141, label: "MacBook" },
  { src: "/landing/reward-ipad.webp", w: 284, h: 320, label: "iPad" },
  { src: "/landing/reward-headphones.webp", w: 211, h: 320, label: "boAt Headphones" },
  { src: "/landing/i-gift.webp", w: 192, h: 192, label: "+ More Rewards" },
];

const PHONE_POINTS = [
  "Learn AI for free with fun, short lessons",
  "Free AI tools & resources for students",
  <>
    Take the AI test, get a certificate for <b>just ₹9</b>
  </>,
  "Stand a chance to win exciting rewards!",
];

const TRUST = [
  { icon: "/landing/i-world.webp", label: "Free AI Learning" },
  { icon: "/landing/i-streak.webp", label: "Quick Test" },
  { icon: "/landing/i-trophy.webp", label: "Certificate at Just ₹9" },
];

/** Reward tile: image on a soft tile + label. `dark` = on the blue phone strip. */
function RewardTile({ r, compact = false }: { r: (typeof REWARDS)[number]; compact?: boolean }) {
  return (
    <div
      className={`flex flex-col items-center justify-end rounded-2xl bg-gradient-to-b from-white to-[#EEF3FF] text-center shadow-sm ${
        compact ? "h-[92px] p-1.5" : "h-[132px] p-3"
      }`}
    >
      <img
        src={r.src}
        alt={r.label.replace("+ ", "")}
        width={r.w}
        height={r.h}
        decoding="async"
        className={`${compact ? "max-h-[48px]" : "max-h-[74px]"} w-auto object-contain drop-shadow-md`}
      />
      <span
        className={`mt-1.5 font-extrabold leading-tight text-[#0F1E4A] ${compact ? "text-[10px]" : "text-[12px]"}`}
      >
        {r.label}
      </span>
    </div>
  );
}

export default function HomeHero() {
  const testHref = signupUrl({ medium: "home-test", campaign: "home" });
  const learnHref = signupUrl({ medium: "home", campaign: "hero-learn" });

  return (
    <section id="home" className="relative -mt-[68px] overflow-hidden pt-[68px] sm:-mt-[76px] sm:pt-[76px]">
      {/* Sky */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#BFE3FF] via-[#DDEFFF] to-[#EEF5FF]" />
      <Cloud className="left-[-30px] top-[110px] w-40 opacity-90 a-floatS" />
      <Cloud className="right-[8%] top-[90px] hidden w-44 opacity-80 lg:block a-floatS" />
      <Cloud className="left-[38%] top-[70px] hidden w-28 opacity-70 md:block" />

      <div className={`${ui.wrap} relative pb-24 pt-6 sm:pt-10 lg:pb-28`}>
        <div className="grid items-center gap-6 lg:grid-cols-[0.7fr_1.75fr_0.9fr] lg:gap-6">
          {/* Chikoo (desktop) */}
          <div className="a-heroL relative hidden lg:block">
            <img
              src="/landing/chikoo-hero.webp"
              alt="Chikoo, the blue otter mascot, waving with his school bag"
              width={560}
              height={824}
              fetchPriority="high"
              className="a-floatM relative z-10 mx-auto w-full max-w-[260px] drop-shadow-[0_18px_24px_rgba(30,64,175,0.3)]"
            />
          </div>

          {/* Copy */}
          <div className="a-heroL relative text-left lg:text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1 text-[12px] font-extrabold text-[#1D4ED8] shadow-sm ring-1 ring-[#CFE0FF]">
              <span aria-hidden="true">✨</span> Chikoo AI Learning Adventure
            </span>

            <div className="relative">
              <h1 className="mt-3 font-heading text-[34px] font-extrabold leading-[1.08] tracking-tight text-[#0F1E4A] sm:text-[44px] lg:text-[42px] xl:text-[46px]">
                Learn AI. Take the Test.
                <br className="hidden sm:block" /> Get Certified.{" "}
                <span className="relative inline-block whitespace-nowrap">
                  <span className="absolute inset-x-[-6px] bottom-[2px] top-[8px] -z-0 -rotate-1 rounded-lg bg-[#FFD84D]" aria-hidden="true" />
                  <span className="relative">Win Rewards.</span>
                </span>
                <Sparks className="ml-1 -translate-y-4 align-middle" />
              </h1>

              {/* Phone: Chikoo + certificate beside the checklist */}
              <div className="mt-4 flex items-start gap-2 lg:hidden">
                <ul className="flex-1 space-y-2.5 pt-1">
                  {PHONE_POINTS.map((p, i) => (
                    <li key={i} className="flex items-start gap-2 text-[14px] font-bold leading-snug text-slate-700">
                      <CheckDot className="mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
                <div className="relative w-[128px] shrink-0 sm:w-[170px]">
                  <img
                    src="/landing/chikoo-hero.webp"
                    alt="Chikoo, the blue otter mascot, waving"
                    width={560}
                    height={824}
                    fetchPriority="high"
                    className="relative z-0 mx-auto w-[96px] drop-shadow-lg sm:w-[130px]"
                  />
                  <div className="relative z-10 -mt-10 h-[100px] w-[128px] rotate-[-5deg] sm:h-[130px] sm:w-[170px]">
                    <CertificateCard className="w-[220px] origin-top-left scale-[0.58] sm:scale-[0.77]" />
                  </div>
                </div>
              </div>

              {/* Desktop paragraph */}
              <p className="mx-auto mt-4 hidden max-w-lg text-[15px] font-medium leading-relaxed text-slate-700 lg:block">
                Learn AI for free with fun lessons, tools and resources. Practice, take the AI test, get your
                certificate for <b className="text-[#0F1E4A]">just ₹9</b>, and stand a chance to{" "}
                <b className="text-[#0F1E4A]">win exciting rewards</b> like a MacBook, iPad, boAt headphones and more!
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:justify-center">
              <a href={testHref} className={ui.btnPrimary}>
                Give the AI Test Now <ArrowRight />
              </a>
              <a href={learnHref} className={ui.btnSecondary}>
                <PlayIcon className="h-5 w-5 text-[#2563EB]" /> Start Learning Free
              </a>
            </div>

            <ul className="mt-5 hidden flex-wrap items-center justify-center gap-x-5 gap-y-2 lg:flex">
              {TRUST.map((t) => (
                <li key={t.label} className="flex items-center gap-1.5 text-[13px] font-bold text-slate-700">
                  <img src={t.icon} alt="" width={22} height={22} className="h-[22px] w-[22px]" />
                  {t.label}
                </li>
              ))}
            </ul>
          </div>

          {/* Rewards card (desktop) */}
          <div className="a-heroR relative hidden lg:block">
            <div className="relative rounded-[1.75rem] border border-white bg-white/75 p-4 pt-7 shadow-[0_18px_40px_-16px_rgba(30,64,175,0.45)] backdrop-blur">
              <span className="absolute -top-3.5 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-b from-[#FFE066] to-[#FBBF24] px-3.5 py-1.5 text-[12px] font-extrabold text-[#5A3A00] shadow-md">
                👑 Stand a Chance to Win
              </span>
              <div className="grid grid-cols-2 gap-2.5">
                {REWARDS.map((r) => (
                  <RewardTile key={r.label} r={r} />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Rewards strip (phone + tablet) */}
        <div className="relative mt-7 rounded-[1.5rem] bg-gradient-to-br from-[#1E40AF] to-[#172B7A] p-3 text-white shadow-[0_16px_36px_-18px_rgba(23,43,122,0.9)] lg:hidden">
          <div className="mb-2.5 flex items-center gap-2 px-1">
            <img src="/landing/i-gift.webp" alt="" width={40} height={40} className="h-10 w-10" />
            <div>
              <p className="font-heading text-[17px] font-extrabold leading-tight">
                Win Exciting <span className="text-[#FFD84D]">Rewards!</span>
              </p>
              <p className="text-[11px] font-medium text-blue-100">Stand a chance to win after taking the AI test</p>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {REWARDS.map((r) => (
              <RewardTile key={r.label} r={r} compact />
            ))}
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] font-medium text-slate-500 lg:hidden">
          *Rewards are not guaranteed. Winners are selected from eligible participants.
        </p>
      </div>

      {/* Grass edge */}
      <Bush className="bottom-0 left-[-30px] w-40 sm:w-56" />
      <Bush className="bottom-0 right-[-30px] w-40 sm:w-56" flip />
      <svg aria-hidden="true" viewBox="0 0 1440 60" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-10 w-full sm:h-14">
        <path d="M0 40 C240 0 480 0 720 26 C960 52 1200 52 1440 20 V60 H0 Z" fill="#EEF5FF" />
      </svg>
    </section>
  );
}
