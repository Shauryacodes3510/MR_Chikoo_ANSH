"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { HOLIDAY_THEME } from "@/lib/holiday";
import CtaButton from "./CtaButton";
import css from "./InsideTheGame.module.css";
import { Ornament, SnowEdge } from "./winter/Decor";
import { Snow } from "./winter/Moving";

const SLIDES = [
  {
    id: "map",
    tab: "Adventure Map",
    text: "Complete AI lessons, unlock treasures and earn XP.",
    alt: "Adventure Map screen in the Mr Chikoo app: the Stuck in the Cave lesson path with a treasure chest, a challenge and Chikoo in a miner's helmet",
    bar: "#26124F",
    icon: <path d="M9 4 3 6.5v14L9 18l6 2.5 6-2.5V4l-6 2.5L9 4Zm0 0v14m6-11.500v14" />,
    sample: false,
  },
  {
    id: "arena",
    tab: "Battle Arena",
    text: "Challenge your friends and put your AI skills to the test.",
    alt: "Battle Arena screen in the Mr Chikoo app: Chikoo versus Minkuu, with a Challenge a Friend button",
    bar: "#0C142C",
    icon: <path d="M4 4l11.500 11.500M20 4 8.500 15.500M4 4h3m-3 0v3m16-3h-3m3 0v3M6 13l5 5m-2.500-2.500L4 20m14-7-5 5m2.500-2.500L20 20" />,
    sample: false,
  },
  {
    id: "leaderboard",
    tab: "Leaderboard",
    text: "Earn XP, climb the ranks and compete with other learners.",
    alt: "Leaderboard screen in the Mr Chikoo app, shown with Chikoo's friends as sample players",
    bar: "#6755E4",
    icon: <path d="M7 4h10v6a5 5 0 0 1-10 0V4Zm0 2H3.500v1.500A3.500 3.500 0 0 0 7 11m10-5h3.500v1.500A3.500 3.500 0 0 1 17 11m-5 4v5m-4 0h8" />,
    sample: true,
  },
];

const COUNT = SLIDES.length;
const AUTOPLAY_MS = 5000;
const SWIPE_PX = 40;
const wrap = (i: number) => (i + COUNT) % COUNT;

const roundButton =
  "flex cursor-pointer items-center justify-center rounded-full bg-white text-[#1255FF] shadow-[0_3px_10px_rgba(18,60,140,0.16)] transition-colors hover:bg-[#EDF4FF]";

function Chevron({ next = false }: { next?: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={next ? "m9 5 7 7-7 7" : "m15 5-7 7 7 7"} />
    </svg>
  );
}

export default function InsideTheGame() {
  const [active, setActive] = useState(0);
  // null = the visitor hasn't used the pause/play button yet.
  const [choice, setChoice] = useState<boolean | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [drag, setDrag] = useState<number | null>(null);

  const sectionRef = useRef<HTMLElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);

  const next = () => setActive((i) => wrap(i + 1));
  const prev = () => setActive((i) => wrap(i - 1));

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting);
      setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }, { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Reduced motion: starts paused, but the play button still works.
  const playing = choice ?? !reducedMotion;
  const running = playing && visible && !hovering && !focused && drag === null;

  // `active` is a dependency, so every change (also a manual one) starts a fresh 5 seconds.
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setActive((i) => wrap(i + 1)), AUTOPLAY_MS);
    return () => clearTimeout(timer);
  }, [running, active]);

  const onTabKey = (e: KeyboardEvent) => {
    const to = { ArrowRight: wrap(active + 1), ArrowLeft: wrap(active - 1), Home: 0, End: COUNT - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setActive(to);
    tabRefs.current[to]?.focus();
  };

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    start.current = { x: e.clientX, y: e.clientY };
    swiped.current = false;
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!start.current) return;
    const dx = e.clientX - start.current.x;
    if (drag === null) {
      if (Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(e.clientY - start.current.y)) return;
      swiped.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    setDrag(dx);
  };
  const onUp = (e: PointerEvent) => {
    const dx = start.current && e.type === "pointerup" ? e.clientX - start.current.x : 0;
    start.current = null;
    if (drag === null) return;
    setDrag(null);
    if (Math.abs(dx) < SWIPE_PX) return;
    // Bring in the screen from the side the drag came from. On desktop the next screen stands on the left.
    const desktop = window.matchMedia("(min-width: 1024px)").matches;
    if (dx < 0 !== desktop) next();
    else prev();
  };

  return (
    <section
      ref={sectionRef}
      id="inside"
      aria-labelledby="inside-heading"
      className={`scroll-mt-14 overflow-hidden md:scroll-mt-20 font-rounded text-[#081438] ${HOLIDAY_THEME ? "relative bg-[linear-gradient(#C4E2FB,#E3F2FE_45%,#C9E4FB)]" : "bg-[#E0F5FF]"}`}
      onFocus={(e) => setFocused(e.target.matches(":focus-visible"))}
      onBlur={() => setFocused(false)}
    >
      {HOLIDAY_THEME && (
        <>
          <Snow />
          <SnowEdge color="#fff" hanging className="-top-px" />
          <SnowEdge color="#fff" className="-bottom-px" />
        </>
      )}
      <div className={`${HOLIDAY_THEME ? "relative !pb-[max(56px,8vw)] !pt-[max(48px,7vw)] " : ""}mx-auto max-w-[1200px] px-4 pb-8 pt-7 lg:grid lg:grid-cols-[42%_58%] lg:grid-rows-[1fr_auto_auto_1fr] lg:px-6 lg:pb-9 lg:pt-10 xl:px-0`}>
        <div className="lg:col-start-1 lg:row-start-2">
          <h2
            id="inside-heading"
            className="text-[26px] font-extrabold leading-tight tracking-[-0.035em] [-webkit-text-stroke:0.02em_currentColor] lg:text-[clamp(38px,3.7vw,54px)]"
          >
            Inside the game
          </h2>

          <div
            role="tablist"
            aria-label="Game features"
            onKeyDown={onTabKey}
            className="mt-3 flex rounded-3xl bg-white shadow-[0_2px_8px_rgba(18,60,140,0.12)] lg:mt-7 lg:w-fit"
          >
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`inside-tab-${s.id}`}
                aria-selected={i === active}
                aria-controls={`inside-panel-${s.id}`}
                tabIndex={i === active ? 0 : -1}
                onClick={() => setActive(i)}
                className={`flex h-11 flex-1 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-3xl px-2 text-[clamp(12px,3.6vw,15px)] font-bold transition-colors duration-300 lg:h-12 lg:flex-none lg:px-4 lg:text-[15px] ${
                  i === active ? "bg-[#1255FF] text-white" : "hover:text-[#1255FF]"
                }`}
              >
                <svg viewBox="0 0 24 24" className="hidden h-5 w-5 xl:block" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {s.icon}
                </svg>
                {s.tab}
              </button>
            ))}
          </div>

          {/* All three texts share one grid cell, so the height never changes. */}
          <div className="mt-3 grid text-center lg:mt-6 lg:max-w-[440px] lg:text-left">
            {SLIDES.map((s, i) => (
              <p
                key={s.id}
                aria-hidden={i !== active}
                className={`col-start-1 row-start-1 text-balance text-[14px] font-medium leading-snug text-[#3D4A7C] transition-opacity duration-[350ms] motion-reduce:transition-none lg:text-[clamp(18px,1.75vw,24px)] ${
                  i === active ? "opacity-100" : "opacity-0"
                }`}
              >
                {s.text}
              </p>
            ))}
          </div>
        </div>

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="App screens"
          className={`mt-4 lg:col-start-2 lg:row-span-4 lg:row-start-1 lg:mt-0 ${css.stageWrap}`}
          onPointerEnter={(e) => setHovering(e.pointerType === "mouse")}
          onPointerLeave={() => setHovering(false)}
        >
          <div className="relative">
            <div
              className={`${css.stage} ${drag === null ? "" : css.dragging}`}
              style={{ "--drag": `${drag ?? 0}px` } as React.CSSProperties}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
            >
              {SLIDES.map((s, i) => {
                const pos = i === active ? "center" : i === wrap(active + 1) ? "right" : "left";
                return (
                  <div
                    key={s.id}
                    id={`inside-panel-${s.id}`}
                    role="tabpanel"
                    aria-labelledby={`inside-tab-${s.id}`}
                    aria-hidden={i !== active}
                    data-pos={pos}
                    className={css.phone}
                    onClick={() => {
                      if (!swiped.current) setActive(i);
                    }}
                  >
                    <Ornament name="card-cap" w={1024} h={64} className="drop-shadow-[0_1.5px_1px_rgba(60,120,190,0.45)] absolute -left-[3%] -top-[5px] z-10 w-[106%] max-w-none" />
                    <div className={css.screen}>
                      <div className={css.status} style={{ background: s.bar }} aria-hidden="true">
                        <span>9:41</span>
                        <span className={css.island} />
                        <svg viewBox="0 0 34 12" className="h-[0.95em]" fill="currentColor">
                          <path d="M0 8h2.500v4H0zM4 5.500h2.500V12H4zM8 3h2.500v9H8zM12 0h2.500v12H12z" />
                          <rect x="18" y="1" width="13" height="10" rx="3" />
                          <rect x="32" y="4" width="1.500" height="4" rx=".7" />
                        </svg>
                      </div>
                      <picture>
                        <source media="(min-width: 1024px)" srcSet={`/landing/inside/${s.id}-tall.webp`} width={585} height={1134} />
                        <img src={`/landing/inside/${s.id}.webp`} alt={s.alt} width={585} height={930} loading="lazy" decoding="async" draggable={false} />
                      </picture>
                      {s.sample && (
                        <span className="absolute inset-x-0 bottom-0 bg-white/90 py-1 text-center text-[10px] font-medium text-[#3D4A7C]">
                          Sample players and scores
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button type="button" onClick={prev} aria-label="Previous screen" className={`${roundButton} absolute left-0 top-1/2 z-10 h-11 w-11 -translate-y-1/2 sm:left-[18%] lg:hidden`}>
              <Chevron />
            </button>
            <button type="button" onClick={next} aria-label="Next screen" className={`${roundButton} absolute right-0 top-1/2 z-10 h-11 w-11 -translate-y-1/2 sm:right-[18%] lg:hidden`}>
              <Chevron next />
            </button>
          </div>

          <div className="relative mx-auto mt-1 flex w-fit items-center lg:mt-5">
            <button type="button" onClick={next} aria-label={`Show ${SLIDES[wrap(active + 1)].tab}`} className={`${roundButton} mr-4 hidden h-10 w-10 lg:flex`}>
              <Chevron />
            </button>
            {SLIDES.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show ${s.tab}`}
                aria-current={i === active}
                className="flex h-11 cursor-pointer items-center px-1"
              >
                <span className={`block rounded-full transition-colors duration-300 ${i === active ? "h-2.5 w-2.5 bg-[#1255FF]" : "h-2 w-2 bg-[#A8C6E8]"}`} />
              </button>
            ))}
            <button type="button" onClick={prev} aria-label={`Show ${SLIDES[wrap(active - 1)].tab}`} className={`${roundButton} ml-4 hidden h-10 w-10 lg:flex`}>
              <Chevron next />
            </button>
            <button
              type="button"
              onClick={() => setChoice(!playing)}
              aria-label={playing ? "Pause automatic slides" : "Play automatic slides"}
              className="absolute left-full top-0 ml-1 flex h-11 w-11 cursor-pointer items-center justify-center text-[#5C7FAE] hover:text-[#1255FF]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                {playing ? <path d="M6 4h4v16H6zM14 4h4v16h-4z" /> : <path d="M7 4v16l13-8z" />}
              </svg>
            </button>
          </div>
        </div>

        <div className="mt-1 text-center lg:col-start-1 lg:row-start-3 lg:mt-8 lg:w-[88%] lg:max-w-[400px]">
          <CtaButton className="h-[50px] bg-[#1255FF] text-[20px] hover:bg-[#0A43D6] lg:h-[56px] lg:text-[22px]" />
          <p className="mt-2 text-[14px] font-medium text-[#3D4A7C] lg:mt-3 lg:text-[17px]">Free game entry after the test.</p>
        </div>
      </div>
    </section>
  );
}
