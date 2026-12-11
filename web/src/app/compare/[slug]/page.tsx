import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/mdx/ArticlePage";
import { articleSchema } from "@/components/mdx/schema";
import { formatDate, getAllContent, getContent, getSlugs, isoDate } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { BRAND } from "@/lib/site";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getSlugs("compare").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const page = getContent("compare", slug);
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

export default async function ComparePage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const page = getContent("compare", slug);
  if (!page) notFound();

  return (
    <ArticlePage
      entry={page}
      medium="compare"
      tldrLabel="Quick verdict"
      crumbs={[{ name: "Compare", path: "/compare" }, { name: page.title }]}
      // FAQPage JSON-LD comes from the <FAQ> block rendered by ArticlePage.
      schemas={[articleSchema(page, "Article")]}
      beforeBody={
        <p className="mb-6 rounded-2xl bg-slate-100 px-4 py-3 text-sm text-slate-600">
          We make {BRAND.name}. Competitor facts come from their own public websites
          {page.lastChecked ? `, last checked on ${formatDate(page.lastChecked)}` : ""}. Spotted something out of
          date? Email <a href={`mailto:${BRAND.email}`} className="font-semibold text-blue-600 underline">{BRAND.email}</a>{" "}
          and we will fix it.
        </p>
      }
      related={getAllContent("compare").filter((p) => p.slug !== page.slug).slice(0, 3)}
      relatedTitle="More comparisons"
    />
  );
}
