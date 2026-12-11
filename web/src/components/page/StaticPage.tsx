import type { Metadata } from "next";
import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import Breadcrumbs from "@/components/mdx/Breadcrumbs";
import CTA from "@/components/mdx/CTA";
import FAQ from "@/components/mdx/FAQ";
import MdxContent, { bodyHasFaq } from "@/components/mdx/MdxContent";
import SiteChrome from "@/components/mdx/SiteChrome";
import { TLDR } from "@/components/mdx/blocks";
import type { Crumb } from "@/components/mdx/schema";
import { formatDate, isoDate, type Faq, type PageEntry } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";
import { BRAND, SITE_URL } from "@/lib/site";

/** Metadata for a content/pages/<slug>.mdx page. */
export function pageMetadata(page: PageEntry): Metadata {
  return buildMetadata({ title: page.seoTitle, description: page.description, path: page.path });
}

export const ORG_REF = { "@id": `${SITE_URL}/#organization` };

/** WebPage-family node for a static page (AboutPage, ContactPage, FAQPage is separate). */
export function webPageSchema(
  page: PageEntry,
  type: "WebPage" | "AboutPage" | "ContactPage" | "CollectionPage" = "WebPage",
  extra: Record<string, unknown> = {},
) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    "@id": `${page.url}#webpage`,
    name: page.title,
    description: page.description,
    url: page.url,
    inLanguage: "en-IN",
    datePublished: isoDate(page.published),
    dateModified: isoDate(page.updated),
    isPartOf: { "@id": `${SITE_URL}/#website` },
    publisher: ORG_REF,
    ...extra,
  };
}

/**
 * Layout for static pages (/about, /ai-test, /privacy …):
 * breadcrumbs → H1 → last updated → TL;DR → body (MDX) → FAQ → CTA.
 * CTAs go to the app's signup page with medium "landing" and campaign = slug.
 */
export default function StaticPage({
  page,
  schemas = [],
  crumbs,
  beforeBody,
  afterBody,
  faqs,
}: {
  page: PageEntry;
  schemas?: Record<string, unknown>[];
  crumbs?: Crumb[];
  beforeBody?: ReactNode;
  afterBody?: ReactNode;
  /** Override the FAQ list (default: frontmatter faqs). Pass [] to hide. */
  faqs?: Faq[];
}) {
  const faqItems = faqs ?? page.faqs.map(({ q, a }) => ({ q, a }));
  const context = { medium: "landing" as const, campaign: page.slug, faqs: faqItems };
  const faqInBody = bodyHasFaq(page.body);

  return (
    <SiteChrome campaign={page.slug}>
      <article className="mx-auto max-w-3xl px-5 pb-6 pt-8 md:px-8">
        <Breadcrumbs items={crumbs ?? [{ name: page.crumb }]} currentPath={page.path} />
        <header className="mt-6">
          <h1 className="font-heading text-3xl font-extrabold leading-tight tracking-tight text-slate-900 md:text-5xl">
            {page.title}
          </h1>
          <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-500">
            <span>
              Last updated{" "}
              <time dateTime={page.updated} className="font-semibold text-slate-700">
                {formatDate(page.updated)}
              </time>
            </span>
            {page.version && (
              <>
                <span aria-hidden="true">·</span>
                <span>{page.version}</span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>By the {BRAND.name} Team</span>
          </p>
        </header>

        {page.tldr && (
          <TLDR label={page.tldrLabel ?? "TL;DR"}>
            <p>{page.tldr}</p>
          </TLDR>
        )}
        {beforeBody}

        <MdxContent source={page.body} context={context} />

        {afterBody}
        {faqItems.length > 0 && !faqInBody && <FAQ items={faqItems} />}
        {page.cta !== "none" && <CTA variant={page.cta} medium="landing" campaign={page.slug} />}
      </article>
      <JsonLd data={schemas} />
    </SiteChrome>
  );
}
