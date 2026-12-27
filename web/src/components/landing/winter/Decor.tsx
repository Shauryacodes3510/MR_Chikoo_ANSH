import { HOLIDAY_THEME } from "@/lib/holiday";
import css from "./Winter.module.css";

/* The still decoration of the Christmas and New Year 2027 look. Nothing here takes a tap or is read out. */

/* eslint-disable @next/next/no-img-element -- small, already optimised WebP */

export const winterArt = (name: string) => `/winter/${name}.webp`;

/** A snow bank on the edge of a section. `hanging` turns it round, for snow that comes from above. */
export function SnowEdge({ color, hanging = false, className = "" }: { color: string; hanging?: boolean; className?: string }) {
  if (!HOLIDAY_THEME) return null;
  return <div aria-hidden="true" className={`${css.edge} ${hanging ? css.hanging : ""} ${className}`} style={{ background: color }} />;
}

/** One ornament. */
export function Ornament({ name, w, h, className = "" }: { name: string; w: number; h: number; className?: string }) {
  if (!HOLIDAY_THEME) return null;
  return <img src={winterArt(name)} alt="" aria-hidden="true" width={w} height={h} loading="lazy" draggable={false} className={`pointer-events-none h-auto select-none ${className}`} />;
}
