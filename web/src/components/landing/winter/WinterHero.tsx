import { signupUrl } from "@/lib/cta";
import Icon from "../icons";
import { SnowEdge, winterArt } from "./Decor";
import { GiftStage, Snow } from "./Moving";

/* eslint-disable @next/next/no-img-element -- small, already optimised WebP */

/** Hero of the Christmas and New Year 2027 look. Phones: text, button, art. From `md` up: the text stands beside the art. */
export default function WinterHero() {
  return (
    <section id="home" className="relative mt-14 overflow-hidden bg-[linear-gradient(#050a30,#0a1250_55%,#142a86)] font-rounded text-white md:mt-20">
      <img src={winterArt("spotlight")} alt="" className="pointer-events-none absolute left-0 top-0 h-auto w-[52%] max-w-[560px] md:w-[34%]" />
      <Snow />
      {/* Snowy trees on both edges. */}
      <img src={winterArt("trees-left")} alt="" className="pointer-events-none absolute -left-[7%] bottom-[14vw] h-auto w-[44%] md:-left-6 md:bottom-3 md:w-[20%] md:max-w-[300px]" />
      <img src={winterArt("trees-left")} alt="" className="pointer-events-none absolute -right-[7%] bottom-[14vw] h-auto w-[44%] -scale-x-100 md:-right-6 md:bottom-3 md:w-[20%] md:max-w-[300px]" />
      <img src={winterArt("firework")} alt="" className="pointer-events-none absolute left-[3%] top-[118px] h-auto w-[15%] opacity-80 md:hidden" />
      <img src={winterArt("firework")} alt="" className="pointer-events-none absolute right-[2%] top-[132px] h-auto w-[14%] opacity-80 md:hidden" />

      <div className="relative mx-auto max-w-[480px] px-4 pb-[9vw] pt-6 md:grid md:min-h-[min(620px,calc(100svh-80px))] md:max-w-[1240px] md:grid-cols-[1.08fr_1fr] md:items-center md:gap-6 md:px-8 md:pb-16 md:pt-8 lg:gap-10">
        <div className="text-center md:pl-[4%] md:text-left">
          <p className="flex items-center justify-center gap-2 text-[clamp(14px,4.2vw,18px)] font-extrabold uppercase leading-none tracking-[0.05em] text-[#FFCF4A] md:justify-start md:text-[clamp(15px,1.5vw,21px)]">
            <span aria-hidden="true">✦</span> New Year 2027 <span aria-hidden="true">✦</span>
          </p>
          <h1 className="mt-3 text-[clamp(36px,11.6vw,58px)] font-extrabold leading-[1.1] tracking-[-0.04em] [-webkit-text-stroke:0.022em_currentColor] [paint-order:stroke_fill] md:mt-4 md:text-[clamp(44px,5.7vw,84px)]">
            Learn AI the <br />
            <span className="text-[#FFD91F]">fun way.</span>
          </h1>
          <p className="mt-3 text-[clamp(14px,4.1vw,19px)] font-medium leading-[1.45] text-[#E6ECFF] md:mt-5 md:text-[clamp(16px,1.7vw,24px)]">
            Take the free AI test to enter.
            <br />
            Play the game to compete for prizes.
          </p>
          <a
            href={signupUrl({ medium: "home-test", campaign: "home" })}
            className="mx-auto mt-4 flex h-[52px] w-full max-w-[380px] items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#1650F5] text-[clamp(18px,5.2vw,24px)] font-extrabold text-white shadow-[0_0_0_2px_#5b8cff,0_8px_24px_rgba(0,20,120,0.5)] transition hover:bg-[#0C41DB] focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-[#FFD91F] active:scale-[0.98] md:mx-0 md:mt-7 md:h-[clamp(52px,4.8vw,66px)] md:text-[clamp(19px,1.9vw,26px)]"
          >
            <span data-cta-label>Take the free test</span>
            <Icon name="arrow" className="h-[0.95em] w-[0.95em]" aria-hidden="true" />
          </a>
        </div>
        <div className="mx-auto mt-3 w-full max-w-[440px] md:mt-0 md:max-w-[min(580px,82svh)]">
          <GiftStage />
        </div>
      </div>
      <SnowEdge color="#fff" className="-bottom-px" />
    </section>
  );
}
