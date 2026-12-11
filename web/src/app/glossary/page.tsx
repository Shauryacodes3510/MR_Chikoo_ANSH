import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import SiteChrome from "@/components/mdx/SiteChrome";
import Breadcrumbs from "@/components/mdx/Breadcrumbs";
import { HubHeader } from "@/components/mdx/ArticleParts";
import { definedTermSetSchema } from "@/components/mdx/schema";
import { getAllContent } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "AI Glossary for Students: Simple AI Terms | Mr Chikoo",
  description:
    "AI words explained simply for students: large language models, prompts, tokens, hallucinations and more. One-line definitions with Chikoo analogies.",
  path: "/glossary",
});

export default function GlossaryIndex() {
  const terms = [...getAllContent("glossary")].sort((a, b) =>
    (a.term ?? a.title).localeCompare(b.term ?? b.title),
  );
  const groups = new Map<string, typeof terms>();
  for (const t of terms) {
    const letter = (t.term ?? t.title).charAt(0).toUpperCase();
    groups.set(letter, [...(groups.get(letter) ?? []), t]);
  }

  return (
    <SiteChrome campaign="glossary">
      <div className="mx-auto max-w-4xl px-5 pt-8 md:px-8">
        <Breadcrumbs items={[{ name: "Glossary" }]} currentPath="/glossary" />
        <HubHeader
          title="AI Glossary for Students"
          intro="Every AI word you keep hearing, explained in one simple sentence, with a Chikoo analogy and an example."
        />
        {[...groups.entries()].map(([letter, list]) => (
          <section key={letter} className="mb-8">
            <h2 className="font-heading mb-3 text-2xl font-extrabold text-blue-600">{letter}</h2>
            <ul className="space-y-3">
              {list.map((t) => (
                <li key={t.slug} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm">
                  <Link href={t.path} className="font-heading text-lg font-extrabold text-slate-900 hover:text-blue-700">
                    {t.term ?? t.title}
                  </Link>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">{t.definition}</p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {terms.length === 0 && <p className="text-slate-600">Terms are on the way.</p>}
      </div>
      <JsonLd data={definedTermSetSchema(terms)} />
    </SiteChrome>
  );
}
