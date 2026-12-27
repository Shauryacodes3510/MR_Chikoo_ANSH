import Link from "next/link";
import { HOLIDAY_THEME } from "@/lib/holiday";
import { BRAND } from "@/lib/site";
import HeadingAccent from "./HeadingAccent";
import Icon from "./icons";
import { Ornament, SnowEdge } from "./winter/Decor";

const GROUPS = [
  {
    title: "Explore",
    links: [
      { href: "#how", label: "How to play" },
      { href: "#inside", label: "Inside the game" },
      { href: "#faq", label: "FAQ" },
      { href: "#prize-rules", label: "Prize rules" },
    ],
  },
  {
    title: "Support & legal",
    links: [
      { href: "/contact", label: "Contact us" },
      { href: "/privacy", label: "Privacy policy" },
      { href: "/terms", label: "Terms of use" },
      { href: "/refund-policy", label: "Refund policy" },
    ],
  },
];

const linkClass =
  "inline-flex min-h-11 items-center text-[15px] font-medium underline-offset-4 transition-colors hover:text-[#1554F6] hover:underline md:min-h-9 md:text-[17px]";

/** Home page footer. Other pages keep the site-wide Footer. */
export default function LandingFooter() {
  return (
    <footer className="bg-white font-rounded text-[#0B153D]">
      <div className="mx-auto max-w-[1150px] px-5 pb-6 pt-6 md:px-6 md:pb-9 md:pt-12 xl:px-0">
        <div className="grid grid-cols-2 gap-x-4 gap-y-5 md:grid-cols-[48%_1fr_auto] lg:grid-cols-[48%_28%_1fr]">
          <div className="col-span-2 md:col-span-1">
            <Link href="/" aria-label="Mr Chikoo home" className="group flex w-fit items-center gap-2.5 md:gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element -- small, already optimised WebP */}
              <img
                src="/assets/mr-chikoo-logo.webp"
                alt=""
                width={256}
                height={256}
                loading="lazy"
                className="h-auto w-[56px] rounded-[15px] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transition-none md:w-[84px] md:rounded-[22px]"
              />
              <span>
                <span className="relative block w-fit text-[24px] font-extrabold leading-tight tracking-[-0.03em] [-webkit-text-stroke:0.02em_currentColor] md:text-[34px]">
                  {BRAND.name}
                  <HeadingAccent />
                </span>
                <span className="block text-[14px] font-medium text-[#475569] md:text-[18px]">Learn AI through play.</span>
              </span>
            </Link>
          </div>

          {GROUPS.map((group) => (
            <nav key={group.title} aria-label={group.title}>
              <h2 className="text-[17px] font-extrabold tracking-[-0.02em] md:text-[21px]">{group.title}</h2>
              <ul className="mt-1 md:mt-2">
                {group.links.map((l) => (
                  <li key={l.href}>
                    {l.href.startsWith("#") ? (
                      <a href={l.href} className={linkClass}>
                        {l.label}
                      </a>
                    ) : (
                      <Link href={l.href} className={linkClass}>
                        {l.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-[#C4CADB] pt-3 text-[14px] font-medium md:mt-7 md:pt-5 md:text-[17px]">
          <p className="text-[#475569]">© 2026 {BRAND.name}</p>
          <a href="#top" className="group flex min-h-11 items-center gap-1.5 font-bold text-[#1554F6] hover:underline">
            Back to top
            <Icon name="arrow" className="h-[0.95em] w-[0.95em] -rotate-90 transition-transform group-hover:-translate-y-1 motion-reduce:transition-none" aria-hidden="true" />
          </a>
        </div>
      </div>
      {HOLIDAY_THEME && <WinterLandscape />}
    </footer>
  );
}

/** Snowy hills and trees under the footer. */
function WinterLandscape() {
  return (
    <div aria-hidden="true" className="relative h-[150px] overflow-hidden bg-[linear-gradient(#fff,#D3E9FC)] md:h-[230px]">
      <svg viewBox="0 0 1200 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-full w-full">
        <path d="M0 150 170 82 300 128 470 48 640 126 790 66 960 132 1080 88 1200 126V200H0Z" fill="#B5D6F5" />
        <path d="M470 48 420 72l34 4 18 14 22-12 36 14ZM790 66l-44 20 32 2 16 12 20-10 34 10ZM170 82l-40 16 30 2 16 10 20-8 26 6Z" fill="#F4FAFF" />
        <path d="M0 176Q200 128 430 164T840 156 1200 150V200H0Z" fill="#DCEEFF" />
      </svg>
      <Ornament name="tree" w={307} h={380} className="absolute -left-4 bottom-5 w-[92px] md:left-[3%] md:bottom-8 md:w-[142px]" />
      <Ornament name="tree" w={307} h={380} className="absolute bottom-7 left-[18%] w-[46px] md:bottom-11 md:left-[17%] md:w-[72px]" />
      <Ornament name="tree" w={307} h={380} className="absolute bottom-7 right-[18%] w-[46px] md:bottom-11 md:right-[17%] md:w-[72px]" />
      <Ornament name="tree" w={307} h={380} className="absolute -right-4 bottom-5 w-[92px] md:right-[3%] md:bottom-8 md:w-[142px]" />
      <SnowEdge color="#fff" className="bottom-0" />
    </div>
  );
}
