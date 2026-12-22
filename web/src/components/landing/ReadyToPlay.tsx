import { CERT } from "@/lib/site";
import CtaButton from "./CtaButton";
import css from "./ReadyToPlay.module.css";

/** Confetti around Chikoo: position in the 200×150 box, rotation and colour. */
const CONFETTI = [
  [22, 38, 24, "#FFD21F"],
  [44, 12, -38, "#F77FD0"],
  [28, 84, -40, "#6FC3FF"],
  [184, 56, 40, "#6FC3FF"],
  [176, 92, -24, "#FFD21F"],
] as const;

/** Last call to action, right above the footer: a rounded card on phones, a full-width band with Chikoo from tablets up. */
export default function ReadyToPlay() {
  return (
    <section
      id="get-chikoo"
      aria-labelledby="ready-heading"
      className={`bg-[#E1F5FE] px-5 pb-8 font-rounded text-white md:overflow-hidden md:bg-[linear-gradient(135deg,#1554F6,#003BD6)] md:p-0 ${css.band}`}
    >
      <div className="mx-auto flex max-w-[480px] flex-col items-center rounded-[18px] bg-[linear-gradient(135deg,#1554F6,#003BD6)] px-4 py-6 text-center md:h-[150px] md:max-w-[1040px] md:flex-row md:gap-6 md:rounded-none md:bg-none md:px-6 md:py-0 md:text-left lg:gap-10 lg:px-8">
        <div className="relative hidden h-full w-[170px] shrink-0 md:block lg:w-[200px]" aria-hidden="true">
          <svg viewBox="0 0 200 150" className="absolute inset-0 h-full w-full overflow-visible">
            <path d="M148 24l3-13M160 32l12-12M168 44l13-6" fill="none" stroke="#FFD21F" strokeWidth={5} strokeLinecap="round" className={css.strokes} />
            {CONFETTI.map(([x, y, turn, color], i) => (
              <g key={i} transform={`translate(${x} ${y}) rotate(${turn})`}>
                <rect x={-6} y={-4} width={12} height={8} rx={1.5} fill={color} className={css.confetti} style={{ animationDelay: `${i * 60}ms` }} />
              </g>
            ))}
          </svg>
          {/* eslint-disable-next-line @next/next/no-img-element -- small, already optimised WebP */}
          <img src="/landing/practice/chikoo-cheer.webp" alt="" width={326} height={289} loading="lazy" className={`absolute bottom-0 left-1/2 h-[130px] w-auto max-w-none ${css.chikoo}`} />
        </div>

        <div className="md:flex-1">
          <h2 id="ready-heading" className="text-[24px] font-extrabold leading-tight tracking-[-0.03em] [-webkit-text-stroke:0.02em_currentColor] md:text-[28px] lg:text-[36px]">
            Ready to play?
          </h2>
          <p className="mt-1 text-[14px] font-medium whitespace-nowrap leading-snug text-[#E4ECFF] md:text-[16px] lg:text-[18px]">
            {CERT.questions} questions · Free game entry
          </p>
        </div>

        <CtaButton className="mt-4 h-[46px] w-full max-w-[260px] shrink-0 rounded-full bg-white text-[17px] text-[#1554F6] hover:bg-[#EEF4FF] md:mt-0 md:h-[52px] md:w-[220px] lg:w-[260px] lg:text-[19px]" />
      </div>
    </section>
  );
}
