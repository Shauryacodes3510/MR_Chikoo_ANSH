import type { SVGProps } from "react";

/** Small line icons for the landing page. Colour follows the text; size comes from `className`. */
const PATHS = {
  check: "M4.500 12.500 10 18 20 6.500",
  cross: "M6 6l12 12M18 6 6 18",
  plus: "M12 4.500v15M4.500 12h15",
  minus: "M4.500 12h15",
  arrow: "M3 12h18M14 5l7 7-7 7",
  brain:
    "M12 5a3 3 0 1 0-5.997.125 4 4 0 0 0-2.526 5.770 4 4 0 0 0 .556 6.588A4 4 0 1 0 12 18V5a3 3 0 1 1 5.997.125 4 4 0 0 1 2.526 5.770 4 4 0 0 1-.556 6.588A4 4 0 1 1 12 18",
};

export default function Icon({ name, ...props }: { name: keyof typeof PATHS } & SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3.2} strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d={PATHS[name]} />
    </svg>
  );
}
