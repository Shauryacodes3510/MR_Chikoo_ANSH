"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { LANDING_FAQS } from "@/data/landingFaqs";
import { HOLIDAY_THEME } from "@/lib/holiday";
import HeadingAccent from "./HeadingAccent";
import Icon from "./icons";
import { Ornament, winterArt } from "./winter/Decor";

/** Phones start with this many questions; larger screens always show all of them. */
const MOBILE_COUNT = 6;

export default function LandingFAQ() {
  const [active, setActive] = useState<number | null>(0);
  const [showAll, setShowAll] = useState(false);
  const [jumped, setJumped] = useState(false);
  const moreRef = useRef<HTMLButtonElement>(null);
  const topBefore = useRef<number | null>(null);

  // "Show fewer" removes rows above the button: scroll by the same amount so the button stays put.
  useLayoutEffect(() => {
    if (topBefore.current === null || !moreRef.current) return;
    window.scrollBy({ top: moreRef.current.getBoundingClientRect().top - topBefore.current, behavior: "instant" });
    topBefore.current = null;
  }, [showAll]);

  // Links such as "#prizes" open their question. The answers switch without animation, so the
  // browser scrolls to the final position.
  useEffect(() => {
    const openFor = (hash: string) => {
      const i = LANDING_FAQS.findIndex((f) => f.id && `#${f.id}` === hash);
      if (i < 0) return false;
      flushSync(() => {
        setJumped(true);
        setActive(i);
        if (i >= MOBILE_COUNT) setShowAll(true);
      });
      return true;
    };
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.('a[href^="#"]');
      if (link) openFor(link.getAttribute("href")!);
    };
    const onHash = () => {
      if (openFor(location.hash)) document.getElementById(location.hash.slice(1))?.scrollIntoView();
    };
    const first = requestAnimationFrame(onHash);
    document.addEventListener("click", onClick);
    window.addEventListener("hashchange", onHash);
    return () => {
      cancelAnimationFrame(first);
      document.removeEventListener("click", onClick);
      window.removeEventListener("hashchange", onHash);
    };
  }, []);

  const toggleAll = () => {
    if (showAll) {
      topBefore.current = moreRef.current?.getBoundingClientRect().top ?? null;
      if (active !== null && active >= MOBILE_COUNT) setActive(null);
    }
    setShowAll(!showAll);
  };

  return (
    <section id="faq" aria-labelledby="faq-heading" className={`scroll-mt-14 font-rounded text-[#0B153D] [overflow-anchor:none] md:scroll-mt-20 ${HOLIDAY_THEME ? "relative overflow-x-clip bg-[linear-gradient(#CFE8FD,#E4F3FE)]" : "bg-[#E1F5FE]"}`}>
      <Ornament name="garland" w={355} h={192} className="absolute -left-6 -top-2 w-[112px] rotate-[-14deg] md:w-[210px]" />
      <Ornament name="garland" w={355} h={192} className="absolute -right-6 -top-2 w-[112px] rotate-[14deg] md:w-[210px]" />
      <div className={`${HOLIDAY_THEME ? "relative !pb-14 !pt-14 md:!pb-24 md:!pt-24 " : ""}mx-auto max-w-[1040px] px-5 py-8 md:grid md:grid-cols-[32%_1fr] md:items-start md:gap-8 md:px-6 md:py-14 lg:gap-12 lg:px-8`}>
        <div className="flex items-center justify-between gap-3 pr-2 md:block md:pr-0">
          <h2 id="faq-heading" className="relative w-fit text-[24px] font-extrabold leading-[1.2] tracking-[-0.03em] [-webkit-text-stroke:0.02em_currentColor] md:text-[28px] lg:text-[34px]">
            Common <br className="hidden md:block" />
            questions
            <HeadingAccent />
          </h2>
          {/* eslint-disable-next-line @next/next/no-img-element -- small, already optimised WebP */}
          <img
            src={HOLIDAY_THEME ? winterArt("chikoo-gift") : "/landing/practice/chikoo-wave.webp"}
            alt=""
            width={HOLIDAY_THEME ? 395 : 348}
            height={HOLIDAY_THEME ? 400 : 396}
            loading="lazy"
            className={`h-auto origin-bottom object-contain transition-transform duration-300 hover:rotate-3 hover:scale-105 motion-reduce:transition-none md:mt-6 ${HOLIDAY_THEME ? "-mb-[18px] w-[112px] md:mb-0 md:w-[210px]" : "w-[80px] md:w-[172px]"}`}
          />
        </div>

        <div className="relative mt-[18px] md:mt-0">
          <Ornament name="card-cap" w={1024} h={64} className="drop-shadow-[0_1.5px_1px_rgba(60,120,190,0.45)] absolute -top-[8px] right-2 z-10 w-[60%] max-w-[380px]" />
          <div className="overflow-hidden rounded-[16px] border border-[#D6E8FA] bg-white shadow-[0_3px_12px_rgba(20,60,120,0.06)] md:rounded-[18px] md:border-[#C7DEFA]">
            {LANDING_FAQS.map((item, i) => {
              const open = i === active;
              return (
                <div key={item.q} id={item.id} className={`scroll-mt-[30vh] border-b border-[#DCEAF8] last:border-b-0 ${i >= MOBILE_COUNT && !showAll ? "max-md:hidden" : ""}`}>
                  <h3>
                    <button
                      type="button"
                      id={`faq-q-${i}`}
                      aria-expanded={open}
                      aria-controls={`faq-a-${i}`}
                      onClick={() => {
                        setJumped(false);
                        setActive(open ? null : i);
                      }}
                      className={`flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 px-3.5 py-[13px] text-left text-[14px] font-bold leading-snug transition-colors hover:text-[#1755FF] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#1554F6] md:min-h-[52px] md:px-5 md:py-[15px] md:text-[16px] ${
                        open ? "text-[#1755FF]" : "text-[#101D42]"
                      }`}
                    >
                      {item.q}
                      <Icon name={open ? "minus" : "plus"} className="h-[17px] w-[17px] shrink-0 text-[#1755FF] md:h-[18px] md:w-[18px]" strokeWidth={3.2} aria-hidden="true" />
                    </button>
                  </h3>
                  {/* Always in the HTML for search engines; `inert` keeps closed answers away from screen readers. */}
                  <div
                    id={`faq-a-${i}`}
                    role="region"
                    aria-labelledby={`faq-q-${i}`}
                    inert={!open}
                    className={`grid ${jumped ? "" : "transition-[grid-template-rows] duration-[220ms] ease-out motion-reduce:transition-none"} ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
                  >
                    <p className="min-h-0 overflow-hidden px-3.5 text-[14px] font-medium leading-normal text-[#475569] md:px-5 md:text-[15px] md:leading-[1.6]">
                      <span className="block pb-3.5 md:pb-4">{item.a}</span>
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <button
            ref={moreRef}
            type="button"
            aria-expanded={showAll}
            onClick={toggleAll}
            className="mx-auto mt-2 flex h-11 cursor-pointer items-center gap-1.5 rounded-xl px-4 text-[14px] font-extrabold text-[#1554F6] md:hidden"
          >
            {showAll ? "Show fewer questions" : "Show all questions"} <span aria-hidden="true">{showAll ? "↑" : "↓"}</span>
          </button>
        </div>
      </div>
    </section>
  );
}
