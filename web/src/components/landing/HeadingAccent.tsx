/** Three small yellow strokes that sit at the top right of a heading. */
export default function HeadingAccent() {
  return (
    <svg
      viewBox="0 0 32 32"
      className="absolute -top-[0.55em] left-full ml-[0.1em] h-[0.85em] w-[0.85em]"
      fill="none"
      stroke="#FFD21F"
      strokeWidth={4.5}
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M5 14 7 4M14 18l8-11M20 26l9-5" />
    </svg>
  );
}
