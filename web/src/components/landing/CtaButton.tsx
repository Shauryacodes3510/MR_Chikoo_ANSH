import type { Ref } from "react";
import { signupUrl } from "@/lib/cta";
import Icon from "./icons";

interface Props {
  /** Size and colour. */
  className?: string;
  label?: string;
  ref?: Ref<HTMLAnchorElement>;
}

/** Link to the existing free AI test sign-up. */
export default function CtaButton({ className = "", label = "Take the free test", ref }: Props) {
  return (
    <a
      ref={ref}
      href={signupUrl({ medium: "home-test", campaign: "home" })}
      className={`flex items-center justify-center gap-2 whitespace-nowrap font-extrabold transition active:scale-[0.98] ${/\brounded-/.test(className) ? "" : "rounded-full"} ${/\btext-\[#/.test(className) ? "" : "text-white"} ${className}`}
    >
      <span data-cta-label>{label}</span>
      <Icon name="arrow" className="h-[0.95em] w-[0.95em]" aria-hidden="true" />
    </a>
  );
}
