/**
 * Shared building blocks for the home page (mrchikoo.com/).
 *
 * Look: light sky-blue page, white rounded cards with a soft blue shadow,
 * deep-blue gradient buttons and bands, a yellow highlight, small yellow
 * "spark" marks next to headings, green bushes at section edges.
 * Server-safe: no hooks, no "use client".
 */
import type { ReactNode } from "react";

/** Class strings reused across sections. */
export const ui = {
  /** Page width container. */
  wrap: "mx-auto w-full max-w-6xl px-4 sm:px-6",
  /** White card. */
  card: "rounded-3xl bg-white border border-white shadow-[0_10px_30px_-12px_rgba(30,64,175,0.25)]",
  /** Primary button (deep blue gradient). */
  btnPrimary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#2F6BFF] to-[#1D4ED8] px-6 py-3.5 text-[15px] font-extrabold text-white shadow-[0_8px_20px_-6px_rgba(29,78,216,0.7)] ring-1 ring-inset ring-white/20 transition hover:brightness-110 active:scale-[0.97]",
  /** Secondary button (white, blue outline). */
  btnSecondary:
    "inline-flex items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-[15px] font-extrabold text-[#1E3A8A] border-2 border-[#BFD3FF] shadow-sm transition hover:border-[#2F6BFF] active:scale-[0.97]",
  /** Yellow button (on dark bands). */
  btnYellow:
    "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#FFE066] to-[#FBBF24] px-6 py-3.5 text-[15px] font-extrabold text-[#1E2A5A] shadow-[0_8px_20px_-6px_rgba(251,191,36,0.8)] transition hover:brightness-105 active:scale-[0.97]",
  /** Dark blue band (certificate, bottom CTA). */
  band: "relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#1E40AF] via-[#1D3A9E] to-[#172B7A] text-white shadow-[0_20px_50px_-20px_rgba(23,43,122,0.8)]",
  /** Heading text colour. */
  ink: "text-[#0F1E4A]",
};

/** Three yellow strokes, like a little burst, next to headings. */
export function Sparks({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className={`inline-block h-6 w-6 shrink-0 text-[#FBBF24] ${flip ? "-scale-x-100" : ""} ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinecap="round"
    >
      <path d="M4 13 L9 11" />
      <path d="M7 5 L10.5 8.5" />
      <path d="M14 3 L14 8" />
    </svg>
  );
}

/** Small pill label above a heading, e.g. "LEARN FOR FREE". */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full bg-[#DCE8FF] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#1D4ED8] ${className}`}
    >
      {children}
    </span>
  );
}

/** Centered section heading with sparks + optional subtitle. */
export function SectionHeading({
  title,
  subtitle,
  eyebrow,
  id,
  className = "",
}: {
  title: ReactNode;
  subtitle?: ReactNode;
  eyebrow?: ReactNode;
  id?: string;
  className?: string;
}) {
  return (
    <div className={`mb-8 text-center sm:mb-10 ${className}`}>
      {eyebrow ? <Eyebrow className="mb-3">{eyebrow}</Eyebrow> : null}
      <h2
        id={id}
        className={`flex items-center justify-center gap-2 font-heading text-[26px] font-extrabold leading-tight sm:text-[34px] ${ui.ink}`}
      >
        <Sparks className="hidden sm:inline-block" />
        <span>{title}</span>
        <Sparks flip />
      </h2>
      {subtitle ? (
        <p className="mx-auto mt-2 max-w-xl text-sm font-medium text-slate-600 sm:text-base">{subtitle}</p>
      ) : null}
    </div>
  );
}

/** Rounded green bush, for section corners. Position it with className. */
export function Bush({ className = "", flip = false }: { className?: string; flip?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 160 90"
      className={`pointer-events-none absolute ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <ellipse cx="40" cy="70" rx="44" ry="34" fill="#3FAE4A" />
      <ellipse cx="88" cy="58" rx="46" ry="42" fill="#4CC15A" />
      <ellipse cx="132" cy="74" rx="34" ry="26" fill="#3FAE4A" />
      <ellipse cx="78" cy="44" rx="22" ry="16" fill="#6BD674" opacity="0.8" />
      <ellipse cx="34" cy="58" rx="14" ry="10" fill="#6BD674" opacity="0.7" />
      <rect x="0" y="84" width="160" height="6" fill="#3FAE4A" />
    </svg>
  );
}

/** Soft white cloud. */
export function Cloud({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 120 50" className={`pointer-events-none absolute ${className}`}>
      <path
        d="M20 48 a18 18 0 0 1 2-35 a24 24 0 0 1 44-6 a20 20 0 0 1 34 12 a15 15 0 0 1 2 29 Z"
        fill="#fff"
      />
    </svg>
  );
}

/** Round blue check used in lists. */
export function CheckDot({ className = "" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-white ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12.5 L10 17 L19 7.5" />
      </svg>
    </span>
  );
}

/** Right arrow for buttons. */
export function ArrowRight({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/** Small play-in-circle icon for "Start Learning Free". */
export function PlayIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      <circle cx="12" cy="12" r="11" fill="currentColor" />
      <path d="M10 8 L16 12 L10 16 Z" fill="#fff" />
    </svg>
  );
}

/**
 * The certificate card (shared by the hero on phones and the certificate band).
 * Pure markup, scales with its container width.
 */
export function CertificateCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`relative rounded-2xl bg-gradient-to-br from-[#FFF8E1] via-white to-[#FFF3C4] p-[3px] shadow-[0_18px_40px_-14px_rgba(120,80,0,0.45)] ${className}`}
    >
      <div className="relative rounded-[14px] border-2 border-[#F5C542] bg-white/90 px-4 pb-4 pt-3 text-center">
        <div className="flex items-center justify-center gap-1.5">
          <img src="/assets/mr-chikoo-logo.webp" alt="" width={18} height={18} className="h-[18px] w-[18px] rounded-[5px]" />
          <span className="text-[11px] font-black text-[#1E3A8A]">Mr Chikoo</span>
        </div>
        <div className="mx-auto mt-1.5 inline-block rounded-full bg-[#FDE68A] px-2.5 py-0.5 text-[8px] font-extrabold uppercase tracking-[0.18em] text-[#8A5A00]">
          AI Certificate
        </div>
        <div className="mt-2 font-script text-[26px] font-bold leading-none text-[#1E3A8A]">Your Name</div>
        <div className="mx-auto my-1.5 h-px w-3/4 bg-slate-300" />
        <p className="text-[9px] font-semibold text-slate-500">has successfully cleared the Chikoo AI Test</p>
        <div className="mt-2 flex items-end justify-between">
          <div className="text-left">
            <div className="font-script text-sm leading-none text-slate-700">Chikoo</div>
            <div className="mt-0.5 h-px w-12 bg-slate-300" />
            <div className="mt-0.5 text-[7px] font-bold uppercase tracking-wide text-slate-400">AI Learning Buddy</div>
          </div>
          <div className="relative flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#FDE68A] via-[#FBBF24] to-[#D97706] ring-2 ring-[#FEF3C7]">
            <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5 L10 17 L19 7.5" />
            </svg>
            <span className="absolute -bottom-2 left-1.5 h-3 w-2 -skew-x-12 rounded-b bg-[#2563EB]" />
            <span className="absolute -bottom-2 right-1.5 h-3 w-2 skew-x-12 rounded-b bg-[#2563EB]" />
          </div>
        </div>
      </div>
    </div>
  );
}
