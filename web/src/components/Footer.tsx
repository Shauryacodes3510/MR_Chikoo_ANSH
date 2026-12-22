import Image from "next/image";
import Link from "next/link";
import { BRAND, playUrl } from "@/lib/site";
import { signupUrl } from "@/lib/cta";

/**
 * Site-wide footer: all hubs + legal pages (seo-aeo-plan/02-technical-seo.md §7).
 * /compare is deliberately not linked until its pages are verified.
 */
const EXPLORE_LINKS = [
  { href: "/learn-ai", label: "Learn AI" },
  { href: "/ai-test", label: "AI Test" },
  { href: "/ai-certificate", label: "Certificate" },
  { href: "/blog", label: "Blog" },
  { href: "/glossary", label: "Glossary" },
  { href: "/parents", label: "For Parents" },
];

const COMPANY_LINKS = [
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/refund-policy", label: "Refund policy" },
  { href: "/contact", label: "Contact" },
];

const linkClass =
  "text-sm text-slate-600 hover:text-blue-600 transition-colors";

interface FooterProps {
  /** Page slug for UTM `utm_campaign` / `ref` on the signup CTA. */
  campaign?: string;
}

export default function Footer({ campaign = "home" }: FooterProps) {
  return (
    <footer className="bg-slate-50 pt-20 pb-10 border-t border-slate-200">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8 mb-16">
          <div className="flex flex-col items-start lg:col-span-1">
            <Link href="/" className="flex items-center gap-2.5 mb-6">
              <Image
                src="/assets/mr-chikoo-logo.webp"
                alt="Mr Chikoo logo"
                width={40}
                height={40}
                className="w-10 h-10 rounded-[11px] object-contain"
              />
              <span className="text-2xl font-black text-[#1E3A8A] tracking-tight">
                {BRAND.name}
              </span>
            </Link>
            <p className="text-sm text-slate-600 mb-4 leading-relaxed">
              {BRAND.oneLiner}
            </p>
            <div className="flex flex-col gap-2 mb-8">
              <a
                href={signupUrl({ medium: "footer", campaign })}
                className="text-sm text-blue-600 font-semibold hover:underline"
              >
                <span data-cta-label>Start free on the web app</span> →
              </a>
              <a
                href={playUrl("footer")}
                target="_blank"
                rel="noopener"
                className="text-sm text-blue-600 font-semibold hover:underline"
              >
                Get the Android app →
              </a>
            </div>
            <div className="flex items-center gap-4">
              {/* TODO(ansh): confirm this Instagram is the brand account */}
              <a
                href="https://www.instagram.com/shauryahelps?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white border border-slate-200 flex items-center justify-center text-slate-500 hover:text-pink-500 hover:border-pink-500 transition-colors shadow-sm"
              >
                <span className="sr-only">Instagram</span>
                <svg
                  className="w-5 h-5"
                  fill="currentColor"
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                >
                  <path
                    fillRule="evenodd"
                    d="M12.315 2c2.43 0 2.784.013 3.808.06 1.064.049 1.791.218 2.427.465a4.902 4.902 0 011.772 1.153 4.902 4.902 0 011.153 1.772c.247.636.416 1.363.465 2.427.048 1.067.06 1.407.06 4.123v.08c0 2.643-.012 2.987-.06 4.043-.049 1.064-.218 1.791-.465 2.427a4.902 4.902 0 01-1.153 1.772 4.902 4.902 0 01-1.772 1.153c-.636.247-1.363.416-2.427.465-1.067.048-1.407.06-4.123.06h-.08c-2.643 0-2.987-.012-4.043-.06-1.064-.049-1.791-.218-2.427-.465a4.902 4.902 0 01-1.772-1.153 4.902 4.902 0 01-1.153-1.772c-.247-.636-.416-1.363-.465-2.427-.047-1.024-.06-1.379-.06-3.808v-.63c0-2.43.013-2.784.06-3.808.049-1.064.218-1.791.465-2.427a4.902 4.902 0 011.153-1.772A4.902 4.902 0 015.45 2.525c.636-.247 1.363-.416 2.427-.465C8.901 2.013 9.256 2 11.685 2h.63zm-.081 1.802h-.468c-2.456 0-2.784.011-3.807.058-.975.045-1.504.207-1.857.344-.467.182-.8.398-1.15.748-.35.35-.566.683-.748 1.15-.137.353-.3.882-.344 1.857-.047 1.023-.058 1.351-.058 3.807v.468c0 2.456.011 2.784.058 3.807.045.975.207 1.504.344 1.857.182.466.399.8.748 1.15.35.35.683.566 1.15.748.353.137.882.3 1.857.344 1.054.048 1.37.058 4.041.058h.08c2.597 0 2.917-.01 3.96-.058.976-.045 1.505-.207 1.858-.344.466-.182.8-.398 1.15-.748.35-.35.566-.683.748-1.15.137-.353.3-.882.344-1.857.048-1.055.058-1.37.058-4.041v-.08c0-2.597-.01-2.917-.058-3.96-.045-.976-.207-1.505-.344-1.858a3.097 3.097 0 00-.748-1.15 3.098 3.098 0 00-1.15-.748c-.353-.137-.882-.3-1.857-.344-1.023-.047-1.351-.058-3.807-.058zM12 6.865a5.135 5.135 0 110 10.27 5.135 5.135 0 010-10.27zm0 1.802a3.333 3.333 0 100 6.666 3.333 3.333 0 000-6.666zm5.338-3.205a1.2 1.2 0 110 2.4 1.2 1.2 0 010-2.4z"
                    clipRule="evenodd"
                  />
                </svg>
              </a>
            </div>
          </div>

          <nav aria-label="Explore" className="flex flex-col">
            <h4 className="font-bold text-slate-900 mb-6">Explore</h4>
            <ul className="space-y-4">
              {EXPLORE_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company and legal" className="flex flex-col">
            <h4 className="font-bold text-slate-900 mb-6">Company</h4>
            <ul className="space-y-4">
              {COMPANY_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex flex-col items-start lg:items-end text-left lg:text-right">
            <div className="flex items-center gap-3 mb-4">
              <div className="relative w-8 h-8 rounded-md overflow-hidden shadow-sm border border-slate-200">
                <Image
                  src="/assets/leap-logo.jpg"
                  alt="LEAP Startup Logo"
                  width={32}
                  height={32}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="text-xl font-black text-slate-800 tracking-tight">
                LEAP STARTUP
              </span>
            </div>
            <p className="text-sm text-slate-600 max-w-[200px]">
              Building the future of education with AI.
            </p>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-200 text-center">
          <p className="text-xs text-slate-500 font-medium">
            © 2026 Mr Chikoo. Crafted for curious minds.
          </p>
        </div>
      </div>
    </footer>
  );
}
