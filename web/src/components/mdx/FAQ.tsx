import JsonLd from "@/components/JsonLd";
import type { Faq } from "@/lib/content";
import { faqSchema } from "./schema";

/**
 * FAQ list rendered as <details> (answers stay in the HTML for crawlers)
 * plus FAQPage JSON-LD. Use once per page.
 */
export default function FAQ({
  items,
  title = "Frequently asked questions",
  schema = true,
}: {
  items: Faq[];
  title?: string;
  schema?: boolean;
}) {
  if (!items?.length) return null;
  return (
    <section id="faq" className="mt-14 scroll-mt-24">
      <h2 className="font-heading text-2xl md:text-3xl font-extrabold text-slate-900 mb-6">
        {title}
      </h2>
      <div className="space-y-3">
        {items.map((f) => (
          <details
            key={f.q}
            className="group rounded-3xl border border-slate-200 bg-white p-5 shadow-sm open:border-blue-200"
          >
            <summary className="flex cursor-pointer list-none items-start justify-between gap-4 font-bold text-slate-900">
              <h3 className="text-base md:text-lg">{f.q}</h3>
              <span
                aria-hidden="true"
                className="mt-1 text-blue-600 transition-transform group-open:rotate-45 text-xl leading-none"
              >
                +
              </span>
            </summary>
            <p className="mt-3 text-slate-600 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
      {schema && <JsonLd data={faqSchema(items)} />}
    </section>
  );
}
