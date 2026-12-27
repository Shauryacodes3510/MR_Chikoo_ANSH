"use client";

import { useEffect, useRef, useState } from "react";
import { HOLIDAY_THEME } from "@/lib/holiday";
import CtaButton from "./CtaButton";
import HeadingAccent from "./HeadingAccent";
import Icon from "./icons";
import css from "./TryQuestion.module.css";
import { Ornament, winterArt } from "./winter/Decor";

type OptionId = "A" | "B" | "C";

const CORRECT: OptionId = "B";

const OPTIONS: { id: OptionId; text: string; feedback: string }[] = [
  {
    id: "A",
    text: "Photos of one cat",
    feedback: "One cat is only one example. AI needs labelled photos of both animals to learn the difference.",
  },
  {
    id: "B",
    text: "Labelled photos of cats and dogs",
    feedback: "Labelled photos help AI learn what makes cats and dogs different.",
  },
  {
    id: "C",
    text: "A list of pet names",
    feedback: "Pet names don't show what animals look like. Labelled photos help AI recognise cats and dogs.",
  },
];

const LOOK = {
  neutral: { box: "border-[#E2E8F0] bg-white text-[#0B153D]", letter: "bg-[#E0EDFF] text-[#1755FF]" },
  selected: { box: "border-[#2563EB] bg-[#EFF6FF] text-[#0B153D]", letter: "bg-[#2563EB] text-white" },
  correct: { box: "border-[#22C55E] bg-[#DCFCE7] text-[#14532D]", letter: "bg-[#BBF7D0] text-[#14532D]" },
  incorrect: { box: "border-[#EF4444] bg-[#FEE2E2] text-[#991B1B]", letter: "bg-[#FECACA] text-[#991B1B]" },
};

const buttonSize = "h-[46px] w-full rounded-[14px] text-[15px] md:mx-auto md:max-w-[280px] md:text-[16px]";

function Mascot({ happy }: { happy: boolean }) {
  const image = "absolute inset-0 h-full w-full object-contain transition-opacity duration-[180ms] motion-reduce:transition-none";
  return (
    <div className={`relative shrink-0 md:mt-6 ${HOLIDAY_THEME ? "-mb-[18px] aspect-square w-[118px] md:mb-0 md:w-[200px]" : "aspect-[340/452] w-[78px] md:w-[146px]"}`} aria-hidden="true">
      <div className="absolute -bottom-[2.5%] left-[4%] h-[6%] w-[92%] rounded-[50%] bg-[#D3E3FA]" />
      <div className={`absolute inset-0 ${happy ? css.cheer : ""}`}>
        {/* eslint-disable @next/next/no-img-element -- small, already optimised WebP */}
        <img src={HOLIDAY_THEME ? winterArt("chikoo-think") : "/landing/practice/chikoo-think.webp"} alt="" width={340} height={452} loading="lazy" className={`${image} ${happy ? "opacity-0" : ""}`} />
        <img src={HOLIDAY_THEME ? winterArt("chikoo-celebrate") : "/landing/practice/chikoo-thumbs-up.webp"} alt="" width={340} height={452} loading="lazy" className={`${image} ${happy ? "" : "opacity-0"}`} />
        {/* eslint-enable @next/next/no-img-element */}
      </div>
      {happy ? (
        <svg viewBox="0 0 100 133" className={`absolute inset-0 h-full w-full overflow-visible ${css.pop}`} fill="#FFD21F">
          {["translate(-4 26)", "translate(98 14) scale(.8)", "translate(104 62)", "translate(-8 74) scale(.75)", "translate(8 2) scale(.6)"].map((t) => (
            <path key={t} transform={t} d="M0-9Q1.500-1.500 9 0 1.500 1.500 0 9-1.500 1.500-9 0-1.500-1.500 0-9Z" />
          ))}
        </svg>
      ) : (
        <svg viewBox="0 0 48 48" className={`absolute ${HOLIDAY_THEME ? "-right-[4%] -top-[4%] w-[26%]" : "-right-[20%] -top-[6%] w-[36%]"}`} strokeLinecap="round" strokeLinejoin="round">
          <path d="M24 3v5M7 12l4 3M41 12l-4 3M3 27h5M45 27h-5" stroke="#FFD21F" strokeWidth={3.5} />
          <path d="M24 13a11 11 0 0 0-6 20c1 1 1.500 2 1.500 3h9c0-1 .5-2 1.500-3a11 11 0 0 0-6-20Z" fill="#FFD21F" stroke="#0B153D" strokeWidth={2} />
          <path d="M20 40h8M21.500 44h5" stroke="#0B153D" strokeWidth={2.500} />
        </svg>
      )}
    </div>
  );
}

/** One practice question. Everything stays in this component: nothing is saved, scored or sent anywhere. */
export default function TryQuestion() {
  const [selected, setSelected] = useState<OptionId | null>(null);
  const [checked, setChecked] = useState(false);
  const ctaRef = useRef<HTMLAnchorElement>(null);

  const correct = checked && selected === CORRECT;

  // The Check button has just been replaced by the link: keep the keyboard focus there.
  useEffect(() => {
    if (checked) ctaRef.current?.focus({ preventScroll: true });
  }, [checked]);

  const lookOf = (id: OptionId): keyof typeof LOOK => {
    if (!checked) return id === selected ? "selected" : "neutral";
    if (id === CORRECT) return "correct";
    return id === selected ? "incorrect" : "neutral";
  };

  return (
    <section id="try-a-question" aria-labelledby="try-heading" className="scroll-mt-14 bg-white font-rounded text-[#0B153D] md:scroll-mt-20">
      <div className="mx-auto grid max-w-[480px] gap-[18px] px-5 py-8 md:max-w-[1040px] md:grid-cols-[2fr_3fr] md:items-center md:gap-8 md:px-6 md:py-14 lg:gap-14 lg:px-8">
        <div className="flex items-center justify-between gap-3 pr-2 md:flex-col md:justify-center md:gap-0 md:pr-0 md:text-center">
          <div>
            <h2 id="try-heading" className="relative w-fit text-[24px] font-extrabold leading-[1.2] tracking-[-0.03em] [-webkit-text-stroke:0.02em_currentColor] md:mx-auto md:text-[28px] lg:text-[34px]">
              Try a question
              <HeadingAccent />
            </h2>
            <p className="mt-1.5 text-balance text-[14px] font-medium leading-normal text-[#475569] md:text-[16px]">A quick warm-up before the AI test.</p>
          </div>
          <Mascot happy={correct} />
        </div>

        <div className="relative rounded-[18px] border border-[#D8B4FE] bg-[linear-gradient(135deg,#F5F0FF,#EDE9FE)] p-4 shadow-[0_4px_14px_rgba(99,68,180,0.06)] md:rounded-[22px] md:p-6">
          <Ornament name="card-cap" w={1024} h={64} className="drop-shadow-[0_1.5px_1px_rgba(60,120,190,0.45)] absolute -top-[9px] right-3 w-[46%] max-w-[260px]" />
          <p className="flex w-fit items-center gap-1.5 rounded-[20px] bg-[#7C3AED] px-2.5 py-[5px] text-[10px] font-extrabold leading-none tracking-wide text-white md:text-[11px]">
            <Icon name="brain" className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            AI TRAINING
          </p>

          <fieldset disabled={checked} className="mt-2.5 min-w-0">
            <legend className="float-left mb-3.5 w-full text-balance text-[17px] font-extrabold leading-snug tracking-[-0.02em] md:text-[20px]">
              Which examples would help AI tell cats and dogs apart?
            </legend>
            <div className="clear-both grid gap-2">
              {OPTIONS.map(({ id, text }) => {
                const look = lookOf(id);
                return (
                  <label
                    key={id}
                    className={`flex min-h-[46px] items-center gap-2.5 rounded-[12px] border-[1.5px] px-3 py-[7px] text-[14px] font-bold leading-snug tracking-[-0.02em] shadow-[0_1px_3px_rgba(15,23,42,0.05)] transition-colors duration-150 ease-in-out has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-[#1554F6] motion-reduce:transition-none md:min-h-[48px] md:gap-3 md:text-[15px] md:tracking-normal ${LOOK[look].box} ${checked ? "" : "cursor-pointer"} ${look === "neutral" && !checked ? "hover:border-[#93B4F8]" : ""} ${look === "incorrect" ? css.shake : ""}`}
                  >
                    <input type="radio" name="practice-question" value={id} checked={selected === id} onChange={() => setSelected(id)} className="sr-only" />
                    <span aria-hidden="true" className={`flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full text-[13px] font-extrabold transition-colors duration-150 ${LOOK[look].letter}`}>
                      {id}
                    </span>
                    <span className="flex-1">{text}</span>
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center">
                      {look === "correct" && <Icon name="check" className={`h-5 w-5 text-[#16A34A] ${css.pop}`} strokeWidth={3.5} role="img" aria-label="Correct answer" />}
                      {look === "incorrect" && <Icon name="cross" className={`h-5 w-5 text-[#DC2626] ${css.pop}`} strokeWidth={3.5} role="img" aria-label="Your answer, not correct" />}
                    </span>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div aria-live="polite">
            {checked && (
              <div className={`mt-3 rounded-[12px] border px-3.5 py-3 ${css.feedback} ${correct ? "border-[#86EFAC] bg-[#DCFCE7]" : "border-[#FED7AA] bg-[#FFF1E7]"}`}>
                <p className={`text-[16px] font-extrabold leading-tight ${correct ? "text-[#166534]" : "text-[#B91C1C]"}`}>
                  {correct ? "Correct!" : "Not quite. B is correct!"}
                </p>
                <p className={`mt-1 text-[13.5px] font-medium leading-snug md:text-[14px] ${correct ? "text-[#14532D]" : "text-[#475569]"}`}>
                  {OPTIONS.find((o) => o.id === selected)?.feedback}
                </p>
              </div>
            )}
          </div>

          <div className={checked ? "mt-3" : "mt-3.5"}>
            {checked ? (
              <CtaButton ref={ctaRef} label="Start the free test" className={`${buttonSize} bg-[#1554F6] hover:bg-[#0F45D0]`} />
            ) : (
              <button
                type="button"
                disabled={selected === null}
                onClick={() => setChecked(true)}
                className={`${buttonSize} flex cursor-pointer items-center justify-center gap-2 bg-[#1554F6] font-extrabold text-white transition-colors duration-150 hover:bg-[#0F45D0] disabled:cursor-not-allowed disabled:bg-[#BFDBFE] disabled:text-[#526B98]`}
              >
                Check answer
                <Icon name="arrow" className="h-[0.95em] w-[0.95em]" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
