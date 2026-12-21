import { signupUrl } from "@/lib/cta";
import { ArrowRight, PlayIcon, Sparks, ui } from "./ui";

const CONFETTI = [
  { c: "bg-[#FBBF24]", p: "left-[8%] top-[14%] h-2.5 w-2.5 rotate-12" },
  { c: "bg-[#F472B6]", p: "left-[46%] top-[10%] h-2 w-3 -rotate-12" },
  { c: "bg-[#34D399]", p: "left-[56%] bottom-[16%] h-2.5 w-2.5 rotate-45" },
  { c: "bg-[#60A5FA]", p: "right-[30%] top-[22%] h-2 w-2 rounded-full" },
  { c: "bg-[#FBBF24]", p: "right-[6%] bottom-[20%] h-3 w-2 -rotate-6" },
  { c: "bg-[#A78BFA]", p: "left-[30%] bottom-[10%] h-2 w-2 rounded-full" },
];

export default function HomeBottomCTA() {
  const testHref = signupUrl({ medium: "home-test", campaign: "bottom" });
  const learnHref = signupUrl({ medium: "home", campaign: "bottom-learn" });

  return (
    <section aria-labelledby="cta-title" className="pb-12 pt-16 sm:pb-16 sm:pt-24">
      <div className={ui.wrap}>
        <div className={`${ui.band} grid items-center gap-4 px-6 py-8 sm:px-10 sm:py-10 md:grid-cols-[1.4fr_1fr] md:overflow-visible`}>
          {CONFETTI.map((d, i) => (
            <span key={i} aria-hidden="true" className={`pointer-events-none absolute rounded-sm ${d.c} ${d.p}`} />
          ))}

          <div className="relative text-center md:text-left">
            <h2
              id="cta-title"
              className="flex items-start justify-center gap-2 font-heading text-[26px] font-extrabold leading-tight sm:text-[34px] md:justify-start"
            >
              <span>Start Your AI Learning Adventure Today!</span>
              <Sparks flip className="mt-1" />
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm font-medium leading-relaxed text-blue-100 sm:text-base md:mx-0">
              Learn for free, take the test, get certified for just ₹9 and stand a chance to win amazing rewards!
            </p>
            <div className="mt-6 flex flex-col items-center gap-3 sm:flex-row sm:justify-center md:justify-start">
              <a href={testHref} className={`${ui.btnYellow} w-full max-w-[280px] sm:w-auto`}>
                Give the AI Test Now <ArrowRight />
              </a>
              <a
                href={learnHref}
                className="inline-flex w-full max-w-[280px] items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-extrabold text-[#1E3A8A] shadow-sm transition hover:bg-blue-50 active:scale-[0.97] sm:w-auto"
              >
                <PlayIcon className="h-4 w-4 text-[#2563EB]" /> Start Learning Free
              </a>
            </div>
          </div>

          <div className="relative flex justify-center md:block md:h-full">
            <img
              src="/landing/chikoo-jump.webp"
              alt="Mr Chikoo jumping with joy"
              width={480}
              height={713}
              loading="lazy"
              decoding="async"
              className="w-[130px] sm:w-[160px] md:absolute md:-top-28 md:right-4 md:w-[230px] lg:-top-32 lg:w-[250px]"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
