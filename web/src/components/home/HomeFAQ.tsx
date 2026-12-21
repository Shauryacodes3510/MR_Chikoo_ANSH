import { HOME_FAQS, type Faq } from "@/data/faqs";
import { ui } from "./ui";

function FaqItem({ f }: { f: Faq }) {
  return (
    <details className={`${ui.card} group px-4 py-3.5 sm:px-5`}>
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-extrabold text-[#0F1E4A] sm:text-[15px] [&::-webkit-details-marker]:hidden">
        {f.q}
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 shrink-0 text-[#2563EB] transition-transform duration-200 group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <p className="mt-2.5 text-sm leading-relaxed text-slate-600">{f.a}</p>
    </details>
  );
}

export default function HomeFAQ() {
  const half = Math.ceil(HOME_FAQS.length / 2);
  const cols = [HOME_FAQS.slice(0, half), HOME_FAQS.slice(half)];

  return (
    <section id="faqs" aria-labelledby="faqs-title" className="py-12 sm:py-16">
      <div className={ui.wrap}>
        <div className="mb-8 text-center sm:mb-10">
          <h2
            id="faqs-title"
            className={`flex items-center justify-center gap-2.5 font-heading text-[26px] font-extrabold leading-tight sm:text-[34px] ${ui.ink}`}
          >
            <span
              aria-hidden="true"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full rounded-bl-md bg-gradient-to-b from-[#3B82F6] to-[#1D4ED8] text-lg font-black text-white shadow-md"
            >
              ?
            </span>
            Frequently Asked Questions
          </h2>
          <p className="mt-2 text-sm font-medium text-slate-600 sm:text-base">Have questions? We&apos;ve got you covered!</p>
        </div>

        <div className="grid gap-3 md:grid-cols-2 md:gap-4">
          {cols.map((col, i) => (
            <div key={i} className="flex flex-col gap-3 md:gap-4">
              {col.map((f) => (
                <FaqItem key={f.q} f={f} />
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
