"use client";

import { useEffect, useRef, useState } from "react";
import { winterArt } from "./Decor";
import css from "./Winter.module.css";

/* The moving parts of the Christmas and New Year 2027 look of the home page. */

/* eslint-disable @next/next/no-img-element -- small, already optimised WebP */

/** Falling snow behind the content. Stands still while the section is off the screen or the tab is hidden. */
export function Snow() {
  const ref = useRef<HTMLDivElement>(null);
  const [run, setRun] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    let seen = false;
    const update = () => setRun(seen && !document.hidden);
    const io = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      update();
    });
    io.observe(ref.current);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return <div ref={ref} aria-hidden="true" className={`chikoo-snow ${css.snow} ${run ? "" : css.paused}`} />;
}

const LOGOS = [
  ["claude", "Claude"],
  ["chatgpt", "ChatGPT"],
  ["gamma", "Gamma"],
];

/**
 * Santa Chikoo opens the gift above the prizes: he looks down, blinks, lifts the lid and follows the atom with his eyes.
 * About 8 seconds, once. It starts when every part is loaded, and without animation it shows the last frame.
 */
export function GiftStage() {
  const rig = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "broken">("loading");
  useEffect(() => {
    const parts = Array.from(rig.current?.querySelectorAll("img") ?? []);
    let live = true;
    // decode() waits for the picture, and fails when it is broken.
    Promise.all(parts.map((img) => img.decode())).then(
      () => { if (live) setState("ready"); },
      () => { if (live) setState("broken"); },
    );
    return () => { live = false; };
  }, []);
  const part = (name: string, file = name) => <img src={winterArt(file)} alt="" draggable={false} className={css[`sg-${name}`]} />;
  return (
    <div
      role="img"
      aria-label="Chikoo the blue otter in a Santa hat, opening a gift above the prizes: a MacBook, boAt headphones, an iPad, and Claude, ChatGPT and Gamma subscriptions"
      className={`${css.stage} ${state === "ready" ? css.playing : ""}`}
    >
      <img src={winterArt("firework")} alt="" className={`${css.firework} absolute -top-[6%] left-[1%] h-auto w-[17%] max-md:hidden`} />
      <img src={winterArt("firework")} alt="" className={`${css.firework} ${css.late} absolute right-0 top-[4%] h-auto w-[14%] max-md:hidden`} />
      {state === "broken" ? (
        <img src={winterArt("chikoo-gift")} alt="" className="absolute left-[24%] top-0 h-auto w-[54%]" />
      ) : (
        <div ref={rig} className={`${css.rig} ${state === "ready" ? css.ready : ""}`}>
          {part("arm")}
          {part("body")}
          {part("glow", "gold-glow")}
          <div className={css["sg-head"]}>
            {part("face", "head")}
            {part("down", "face-down")}
            {part("blink", "face-blink")}
          </div>
          {part("sparks", "gift-sparks")}
          {part("atom")}
          {part("lid")}
        </div>
      )}
      <div className={css.podiumFront} />
      <div className={css.podiumTop} />
      <img src={winterArt("reward-macbook")} alt="" className={css.prize} style={{ left: "11cqw", top: "48.5cqw", width: "32cqw" }} />
      <img src={winterArt("reward-ipad")} alt="" className={css.prize} style={{ left: "69cqw", top: "47cqw", width: "19cqw" }} />
      <img src={winterArt("reward-boat-headphones")} alt="" className={css.prize} style={{ left: "46cqw", top: "49.5cqw", width: "14cqw" }} />
      <ul className={css.logos}>
        {LOGOS.map(([file, name]) => (
          <li key={file} className="text-[#0B153D]">
            <img src={winterArt(`logo-${file}`)} alt="" />
            {name}
          </li>
        ))}
      </ul>
    </div>
  );
}
