import { signupUrl } from "@/lib/cta";
import { ArrowRight, CertificateCard, Sparks, ui } from "./ui";

const TICKS = ["Verified & Shareable", "Great for Your Profile", "Shows Your AI Skills"];

function GreenTick() {
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white"
    >
      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5 L10 17 L19 7.5" />
      </svg>
    </span>
  );
}

export default function CertificateSection() {
  const href = signupUrl({ medium: "home-test", campaign: "certificate" });

  return (
    <section id="certificate" aria-labelledby="certificate-title" className="py-12 sm:py-16">
      <div className={ui.wrap}>
        <div className={`${ui.band} px-5 pb-8 pt-8 sm:px-10 md:overflow-visible md:py-10 md:pl-[330px] lg:pl-[380px]`}>
          {/* Certificate: on top on phones, hanging over the left edge on desktop. */}
          <div className="mx-auto mb-6 flex justify-center md:absolute md:-left-4 md:top-1/2 md:mb-0 md:-translate-y-1/2 lg:-left-6">
            <CertificateCard className="w-[260px] -rotate-6 sm:w-[320px]" />
          </div>

          <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/5" />
          <span aria-hidden="true" className="pointer-events-none absolute bottom-4 right-24 h-3 w-3 rounded-full bg-[#FBBF24]/70" />

          <div className="relative text-center md:text-left">
            <h2
              id="certificate-title"
              className="flex flex-wrap items-center justify-center gap-2 font-heading text-[24px] font-extrabold leading-tight sm:text-[30px] md:justify-start"
            >
              <Sparks className="hidden md:inline-block" />
              <span>
                Get Your AI Certificate for Just <span className="text-[#FFD43B]">₹9</span>
              </span>
              <span
                aria-hidden="true"
                className="inline-block h-6 w-6 rounded-full bg-gradient-to-br from-[#FDE68A] via-[#FBBF24] to-[#D97706] ring-2 ring-[#FEF3C7]/60"
              />
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm font-medium leading-relaxed text-blue-100 sm:text-base md:mx-0">
              Take the AI test, pay a one-time ₹9 and get your Chikoo AI certificate with your name and AI level. A
              great way to show your AI skills and learning journey!
            </p>
            <ul className="mt-5 flex flex-col items-center gap-2.5 sm:flex-row sm:flex-wrap sm:justify-center sm:gap-x-6 md:justify-start">
              {TICKS.map((t) => (
                <li key={t} className="flex items-center gap-2 text-sm font-bold text-white">
                  <GreenTick />
                  {t}
                </li>
              ))}
            </ul>
            <a href={href} className={`${ui.btnYellow} mt-6`}>
              Give the AI Test Now <ArrowRight />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
