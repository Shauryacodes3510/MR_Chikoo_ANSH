/**
 * "Your AI Learning Journey with Chikoo": six steps from learning to winning,
 * drawn as a game path (numbered badges, dashed trail, golden last stop).
 */
import { ui, SectionHeading } from "./ui";

interface Step {
  title: string;
  text: string;
  icon: string | null;
  alt: string;
  tint: string;
}

const STEPS: Step[] = [
  { title: "Learn for Free", text: "Join free AI lessons, tools and resources.", icon: "/landing/i-world.webp", alt: "Globe icon", tint: "from-[#E8F1FF]" },
  { title: "Practice", text: "Build your skills with fun activities.", icon: "/landing/i-practice.webp", alt: "Notebook and pencil icon", tint: "from-[#E3FAF6]" },
  { title: "Take the Test", text: "Show what you've learned.", icon: "/landing/i-quest.webp", alt: "Target icon", tint: "from-[#F1EBFF]" },
  { title: "Get Certificate", text: "Clear the test and get your AI certificate for just ₹9.", icon: null, alt: "", tint: "from-[#FFF6DB]" },
  { title: "Participate", text: "Students who take the test can take part in reward contests.", icon: "/landing/i-gift.webp", alt: "Gift box icon", tint: "from-[#FBEFFF]" },
  { title: "Win Rewards", text: "Stand a chance to win a MacBook, iPad, boAt headphones and more.", icon: "/landing/i-trophy.webp", alt: "Trophy icon", tint: "from-[#FFF3D1]" },
];

/** Mini certificate drawing for step 4. */
function CertIcon() {
  return (
    <svg viewBox="0 0 64 64" className="h-14 w-14 sm:h-16 sm:w-16" aria-hidden="true">
      <rect x="6" y="12" width="52" height="36" rx="5" fill="#FFF8E1" stroke="#F5C542" strokeWidth="3" />
      <rect x="14" y="20" width="26" height="4" rx="2" fill="#1E3A8A" />
      <rect x="14" y="28" width="20" height="3" rx="1.5" fill="#CBD5E1" />
      <rect x="14" y="34" width="16" height="3" rx="1.5" fill="#CBD5E1" />
      <path d="M44 42 L40 56 L45 53 L48 58 L50 44 Z" fill="#2563EB" />
      <path d="M50 42 L54 56 L49 53 L46 58 L44 44 Z" fill="#1D4ED8" />
      <circle cx="47" cy="38" r="9" fill="#FBBF24" stroke="#FEF3C7" strokeWidth="2" />
      <path d="M43 38.5 L46 41.5 L51.5 35.5" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-5 w-5 text-[#2563EB] ${className}`} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function JourneySection() {
  return (
    <section id="journey" aria-labelledby="journey-title" className="relative py-12 sm:py-16">
      <div className={ui.wrap}>
        <SectionHeading
          id="journey-title"
          title="Your AI Learning Journey with Chikoo"
          subtitle="A simple, fun and rewarding path — from learning to winning!"
        />

        <div className="relative">
          {/* Dashed trail behind the cards (desktop row). */}
          <div aria-hidden="true" className="absolute left-[6%] right-[6%] top-1/2 hidden -translate-y-1/2 border-t-[3px] border-dashed border-[#9DBBFF] lg:block" />
          {/* Dashed trail down the middle (phone/tablet grid). */}
          <div aria-hidden="true" className="absolute bottom-8 left-1/2 top-8 -translate-x-1/2 border-l-[3px] border-dashed border-[#9DBBFF] lg:hidden" />

          <ol className="relative grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-6">
            {STEPS.map((step, i) => {
              const last = i === STEPS.length - 1;
              return (
                <li key={step.title} className="relative">
                  <div
                    className={`relative flex h-full flex-col items-center rounded-3xl border bg-gradient-to-b ${step.tint} to-white px-3 pb-4 pt-6 text-center transition hover:-translate-y-1 ${
                      last
                        ? "border-[#FCD34D] shadow-[0_0_0_4px_rgba(252,211,77,0.25),0_14px_34px_-10px_rgba(245,158,11,0.55)]"
                        : "border-white shadow-[0_10px_30px_-12px_rgba(30,64,175,0.25)]"
                    }`}
                  >
                    <span
                      className={`absolute -top-3 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full text-xs font-black text-white ring-4 ring-[#EEF5FF] ${
                        last ? "bg-gradient-to-b from-[#FBBF24] to-[#D97706]" : "bg-gradient-to-b from-[#2F6BFF] to-[#1D4ED8]"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <div className="flex h-16 items-center justify-center sm:h-[72px]">
                      {step.icon ? (
                        <img
                          src={step.icon}
                          alt={step.alt}
                          width={64}
                          height={64}
                          loading="lazy"
                          decoding="async"
                          className="h-14 w-14 object-contain sm:h-16 sm:w-16"
                        />
                      ) : (
                        <CertIcon />
                      )}
                    </div>
                    <h3 className={`mt-2 font-heading text-[15px] font-extrabold leading-tight ${ui.ink}`}>
                      {step.title}
                    </h3>
                    {step.title === "Get Certificate" ? (
                      <span className="mt-1 rounded-full bg-[#FDE68A] px-2 py-0.5 text-[11px] font-extrabold text-[#8A5A00]">Just ₹9</span>
                    ) : null}
                    <p className="mt-1.5 text-[12px] font-medium leading-snug text-slate-600">{step.text}</p>
                  </div>
                  {!last ? (
                    <Arrow className="absolute -right-[19px] top-1/2 z-10 hidden -translate-y-1/2 lg:block" />
                  ) : null}
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}
