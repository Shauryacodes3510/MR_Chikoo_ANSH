import { signupUrl } from "@/lib/cta";

/** Three short yellow strokes, like the ones around Chikoo in the banner. */
function Sparks({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" stroke="#FAC814" strokeWidth={5} strokeLinecap="round" aria-hidden="true">
      <path d="M5 13 13 3M15 22 36 17M13 32l12 5" />
    </svg>
  );
}

/**
 * Phones: text on top, banner below. From `md` up: text on the left, banner across the whole section.
 * On desktop everything is sized in cqh/cqw (the section's own size), so the text stays in proportion
 * to the banner on every screen. The wider banners are the same art with more sky on the left.
 */
export default function LandingHero() {
  return (
    <section
      id="home"
      className="relative mt-14 overflow-hidden bg-[#8DD6FD] font-rounded text-[#040C3E] md:mt-20 md:h-[min(56.25vw,max(480px,40vw,calc(100svh-80px)))] md:[container-type:size]"
    >
      <picture>
        <source media="(min-width: 768px) and (min-aspect-ratio: 41/20)" srcSet="/landing/hero/hero-desktop-ultrawide.webp" />
        <source media="(min-width: 768px) and (min-aspect-ratio: 7/4)" srcSet="/landing/hero/hero-desktop-wide.webp" />
        <source media="(min-width: 768px)" srcSet="/landing/hero/hero-desktop.webp" />
        <img
          src="/landing/hero/hero-mobile.webp"
          alt="Chikoo the blue otter cheering behind the prizes: a laptop, boAt headphones, an iPad, and Claude, ChatGPT and Gamma subscriptions"
          fetchPriority="high"
          className="absolute inset-x-0 bottom-0 h-auto w-full max-w-none md:h-full md:object-cover md:object-[100%_30%]"
        />
      </picture>
      {/* Phones: the banner's clouds melt into the white section below. */}
      <div className="absolute inset-x-0 bottom-0 h-[13vw] bg-gradient-to-b from-white/0 to-white md:hidden" />

      <div className="relative px-[8%] pb-[99vw] pt-12 text-center md:absolute md:bottom-[9cqh] md:left-[max(5cqw,50cqw-92cqh)] md:top-0 md:flex md:flex-col md:items-start md:justify-center md:p-0 md:text-left md:[--fs:min(13.2cqh,15cqw-15.7cqh)]">
        <p className="relative mb-[calc(var(--fs)*0.2)] hidden w-fit rounded-full bg-[#FFDB4D] px-[1.8em] py-[0.55em] text-[max(11px,calc(var(--fs)*0.23))] font-extrabold leading-none tracking-[0.01em] md:block">
          AI ADVENTURE GAME
          <Sparks className="absolute left-[calc(100%+0.4em)] top-[-0.9em] w-[2.1em]" />
        </p>

        <h1 className="text-[clamp(34px,10.6vw,60px)] font-extrabold leading-[1.13] tracking-[-0.045em] [-webkit-text-stroke:0.022em_currentColor] [paint-order:stroke_fill] [word-spacing:-0.1em] md:text-[length:var(--fs)] md:leading-[1.1]">
          Play for a <br className="hidden md:block" />
          chance <br className="md:hidden" />
          to{" "}
          <span className="relative inline-block text-[#0030DF]">
            win<span className="md:hidden"> big.</span>
            <svg
              viewBox="0 0 240 18"
              preserveAspectRatio="none"
              className="absolute -bottom-[0.1em] left-[3%] h-[0.17em] w-[80%] md:left-0 md:w-full"
              fill="none"
              stroke="#FAC814"
              strokeWidth={10}
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M6 12Q120 2 234 9" />
            </svg>
          </span>
        </h1>

        <p className="mt-5 text-[clamp(15px,4.35vw,24px)] font-medium leading-[1.45] md:mt-[calc(var(--fs)*0.3)] md:text-[max(13px,calc(var(--fs)*0.33))] md:leading-[1.32]">
          Take the free AI test to enter.
          <br />
          <span className="md:hidden">Play the game to compete for prizes.</span>
          <span className="hidden md:inline">Win prizes by playing the game.</span>
        </p>

        <div className="md:w-fit">
          <a
            href={signupUrl({ medium: "home-test", campaign: "home" })}
            className="mx-auto mt-6 flex h-[clamp(44px,10.8vw,64px)] max-w-md items-center justify-center gap-2 rounded-[18px] bg-[#0030DF] text-[clamp(17px,5.2vw,28px)] font-extrabold whitespace-nowrap text-white transition hover:bg-[#0026B3] active:scale-[0.98] md:mx-0 md:mt-[calc(var(--fs)*0.32)] md:w-fit md:h-[max(40px,calc(var(--fs)*0.76))] md:max-w-none md:rounded-full md:px-[1.7em] md:text-[max(15px,calc(var(--fs)*0.34))]"
          >
            <span data-cta-label>Take the free test</span>
            <svg viewBox="0 0 24 24" className="h-[0.95em] w-[0.95em]" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 12h18M14 5l7 7-7 7" />
            </svg>
          </a>

          <p className="mt-3 text-[clamp(13px,3.7vw,20px)] font-medium md:mt-[calc(var(--fs)*0.12)] md:text-[max(12px,calc(var(--fs)*0.21))] md:leading-[1.65]">
            <span className="md:hidden">Free entry</span>
            <span className="hidden md:inline">Free game entry · No purchase required</span>
            <span className="mx-2.5 md:hidden" aria-hidden="true">•</span>
            <br className="hidden md:block" />
            <a href="#prize-rules" className="underline decoration-1 underline-offset-4 md:text-[#0030DF] md:underline-offset-2">
              View prize rules
            </a>
          </p>
        </div>
      </div>

      {/* Desktop: prize names on the front of the podium (its centre is 57.6% of the height from the right). */}
      <div className="absolute bottom-[4.6cqh] right-[57.6cqh] hidden translate-x-1/2 whitespace-nowrap text-center text-white md:block">
        <p className="relative text-[4.1cqh] font-extrabold leading-tight tracking-[-0.01em]">
          Laptop · iPad · boAt headphones
          <Sparks className="absolute right-[calc(100%+0.7em)] top-0 w-[0.95em] -scale-x-100" />
          <Sparks className="absolute left-[calc(100%+0.7em)] top-0 w-[0.95em]" />
        </p>
        <p className="text-[2.75cqh] font-medium leading-snug">Claude, ChatGPT &amp; Gamma subscriptions</p>
      </div>
    </section>
  );
}
