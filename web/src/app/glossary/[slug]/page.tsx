import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import SiteChrome from "@/components/mdx/SiteChrome";
import Breadcrumbs from "@/components/mdx/Breadcrumbs";
import CTA from "@/components/mdx/CTA";
import FAQ from "@/components/mdx/FAQ";
import MdxContent, { bodyHasFaq } from "@/components/mdx/MdxContent";
import { ArticleMeta, DraftBanner } from "@/components/mdx/ArticleParts";
import { definedTermSchema } from "@/components/mdx/schema";
import { getAllContent, getContent, getSlugs } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getSlugs("glossary").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const term = getContent("glossary", slug);
  if (!term) return {};
  return buildMetadata({
    title: term.seoTitle ?? `${term.title} | Mr Chikoo`,
    description: term.description,
    path: term.path,
  });
}

export default async function GlossaryTermPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const term = getContent("glossary", slug);
  if (!term) notFound();

  const all = getAllContent("glossary");
  const related = term.related
    .map((s) => all.find((t) => t.slug === s))
    .filter((t): t is NonNullable<typeof t> => Boolean(t));
  const faqInBody = bodyHasFaq(term.body);

  return (
    <SiteChrome campaign={term.slug}>
      <article className="mx-auto max-w-3xl px-5 pt-8 md:px-8">
        <DraftBanner draft={term.draft} />
        <Breadcrumbs items={[{ name: "Glossary", path: "/glossary" }, { name: term.term ?? term.title }]} currentPath={term.path} />
        <header className="mt-6">
          <h1 className="font-heading text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
            {term.title}
          </h1>
          <ArticleMeta entry={term} />
        </header>

        <p className="mt-8 rounded-3xl border-2 border-blue-100 bg-blue-50/70 p-6 text-lg leading-relaxed text-slate-900">
          <strong>{term.definition}</strong>
        </p>

        <div>
          <MdxContent source={term.body} context={{ medium: "glossary", campaign: term.slug, faqs: term.faqs }} />
        </div>

        {related.length > 0 && (
          <section className="mt-12">
            <h2 className="font-heading mb-4 text-2xl font-extrabold text-slate-900">Related terms</h2>
            <ul className="flex flex-wrap gap-2">
              {related.map((r) => (
                <li key={r.slug}>
                  <Link
                    href={r.path}
                    className="inline-block rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
                  >
                    {r.term ?? r.title}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {term.faqs.length > 0 && !faqInBody && <FAQ items={term.faqs} />}
        <CTA variant={term.cta} medium="glossary" campaign={term.slug} />
        <p className="mt-6 text-sm">
          <Link href="/glossary" className="font-semibold text-blue-600 hover:underline">← All AI terms</Link>
        </p>
      </article>
      <JsonLd data={definedTermSchema(term)} />
    </SiteChrome>
  );
}
