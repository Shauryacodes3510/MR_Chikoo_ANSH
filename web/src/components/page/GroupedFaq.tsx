import JsonLd from "@/components/JsonLd";
import { faqSchema } from "@/components/mdx/schema";
import type { Faq } from "@/lib/content";

export interface FaqGroup {
  title: string;
  items: Faq[];
}

/**
 * FAQ hub: several groups of <details> Q&As (answers stay in the HTML)
 * plus ONE FAQPage JSON-LD with every question on the page.
 */
export default function GroupedFaq({ groups }: { groups: FaqGroup[] }) {
  const all = groups.flatMap((g) => g.items);
  if (!all.length) return null;
  return (
    <div id="faq" className="mt-10 scroll-mt-24">
      {groups.map((g) => (
        <section key={g.title} className="mt-10">
          <h2 className="font-heading mb-5 text-2xl font-extrabold text-slate-900 md:text-3xl">{g.title}</h2>
          <div className="space-y-3">
            {g.items.map((f) => (
              <details
                key={f.q}
                className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm open:border-blue-200"
              >
                <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold text-slate-900">
                  <h3 className="text-base md:text-lg">{f.q}</h3>
                  <span
                    aria-hidden="true"
                    className="mt-1 text-xl leading-none text-blue-600 transition-transform group-open:rotate-45"
                  >
                    +
                  </span>
                </summary>
                <p className="mt-3 leading-relaxed text-slate-600">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      ))}
      <JsonLd data={faqSchema(all)} />
    </div>
  );
}
