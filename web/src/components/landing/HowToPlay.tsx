import { CERT } from "@/lib/site";
import { HOLIDAY_THEME } from "@/lib/holiday";
import CtaButton from "./CtaButton";

const STEPS = [
  { icon: "test", title: "Take the test", text: `Answer ${CERT.questions} AI questions.` },
  { icon: "game", title: "Enter the game", text: "Play for free after the test." },
  { icon: "trophy", title: "Play for prizes", text: "Compete for a chance to win." },
];

function Strokes({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 46 42"
      className={`h-[0.72em] w-[0.8em] shrink-0 ${flip ? "-scale-x-100" : ""}`}
      fill="none"
      stroke="#FAC814"
      strokeWidth={8}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M26 6 40 20M6 25l24 9" />
    </svg>
  );
}

/** Kept short on purpose: on a desktop screen the next section shows below it. */
export default function HowToPlay() {
  return (
    <section id="how" className="relative scroll-mt-14 bg-white font-rounded text-[#040C3E] md:scroll-mt-20">
      {/* Desktop: cloud edge over the bottom of the hero (on phones the banner already ends in clouds). */}
      {!HOLIDAY_THEME && <svg aria-hidden="true" className="absolute inset-x-0 bottom-[calc(100%-1px)] hidden h-[18px] w-full text-white md:block">
        <defs>
          <pattern id="cloud-edge" width="420" height="18" patternUnits="userSpaceOnUse">
            <g fill="currentColor">
              <ellipse cx="70" cy="20" rx="78" ry="17" />
              <ellipse cx="185" cy="20" rx="58" ry="11" />
              <ellipse cx="290" cy="20" rx="72" ry="19" />
              <ellipse cx="385" cy="20" rx="52" ry="12" />
              <ellipse cx="-35" cy="20" rx="52" ry="12" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="18" fill="url(#cloud-edge)" />
      </svg>}
      <div className="mx-auto max-w-[1240px] px-4 pb-10 pt-4 md:px-8 md:pb-11 md:pt-5">
        <h2 className="flex items-center justify-center gap-[0.4em] text-[28px] font-extrabold leading-tight tracking-[-0.035em] [-webkit-text-stroke:0.02em_currentColor] md:text-[clamp(34px,3.4vw,50px)]">
          <Strokes />
          How to play
          <Strokes flip />
        </h2>

        <ol className="mt-4 rounded-[22px] border-[1.5px] border-[#A9D3F8] px-4 md:mt-6 md:grid md:grid-cols-3 md:gap-4 md:rounded-none md:border-0 md:px-0">
          {STEPS.map((step, i) => (
            <li
              key={step.icon}
              className="flex items-center border-[#A9D3F8] py-3 not-last:border-b-[1.5px] md:rounded-[22px] md:border-[1.5px] md:px-[6%] md:py-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- small, already optimised WebP */}
              <img
                src={`/landing/howto/${step.icon}.webp`}
                alt=""
                width={120}
                height={120}
                loading="lazy"
                className="h-[62px] w-[74px] shrink-0 object-contain md:h-[clamp(64px,8.4vw,112px)] md:w-[34%]"
              />
              <div className="ml-4 border-l-[1.5px] border-[#A9D3F8] py-1.5 pl-4 md:ml-[5%] md:pl-[6%] lg:py-3">
                <h3 className="flex gap-2 text-[18px] font-extrabold leading-tight tracking-[-0.025em] md:block md:text-[clamp(16px,1.65vw,23px)]">
                  <span className="text-[#0030DF] md:block">0{i + 1}</span> {step.title}
                </h3>
                <p className="mt-0.5 text-[14px] font-medium leading-snug text-[#3D4A7C] md:text-[clamp(13px,1.35vw,18px)]">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-4 flex items-center rounded-[20px] bg-[#E8E0FD] px-4 py-3 md:mt-5 md:justify-center md:py-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element -- small, already optimised WebP */}
          <img
            src="/landing/howto/certificate.webp"
            alt=""
            width={112}
            height={72}
            loading="lazy"
            className="h-[52px] w-[74px] shrink-0 object-contain md:h-[64px] md:w-[100px]"
          />
          <div className="ml-4 border-l-[1.5px] border-[#8E93BE] pl-4 md:border-0 md:pl-1">
            <h3 className="text-[17px] font-extrabold leading-tight tracking-[-0.025em] md:text-[22px]">Optional certificate · ₹{CERT.price}</h3>
            <p className="mt-0.5 text-[13px] font-medium leading-snug text-[#3D4A7C] md:text-[17px]">Get it at any score. No effect on prizes.</p>
          </div>
        </div>

        <CtaButton className="mt-4 h-[50px] bg-[#0030DF] text-[20px] hover:bg-[#0026B3] md:mx-auto md:mt-6 md:h-[56px] md:w-[400px] md:text-[22px]" />
      </div>
    </section>
  );
}
