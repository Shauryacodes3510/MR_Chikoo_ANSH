import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/mdx/ArticlePage";
import { articleSchema, itemListSchema } from "@/components/mdx/schema";
import { getAllContent, getContent, getSlugs, isoDate } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { BRAND } from "@/lib/site";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getSlugs("best").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getContent("best", slug);
  if (!page) return {};
  return buildMetadata({
    title: page.seoTitle ?? `${page.title} | Mr Chikoo`,
    description: page.description,
    path: page.path,
    type: "article",
    publishedTime: isoDate(page.published),
    modifiedTime: isoDate(page.updated),
  });
}

export default async function BestPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = getContent("best", slug);
  if (!page) notFound();

  return (
    <ArticlePage
      entry={page}
      medium="best"
      tldrLabel="Short answer"
      crumbs={[{ name: page.title }]}
      // FAQPage JSON-LD comes from the <FAQ> block rendered by ArticlePage.
      schemas={[articleSchema(page, "Article"), ...(page.items.length ? [itemListSchema(page)] : [])]}
      beforeBody={
        <p className="mb-6 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
          Disclosure: we make {BRAND.name}. It is included in this list and we have tried to rank it
          honestly. Prices and features of other products come from their own websites.
        </p>
      }
      related={getAllContent("best").filter((p) => p.slug !== page.slug).slice(0, 3)}
      relatedTitle="More guides"
    />
  );
}
