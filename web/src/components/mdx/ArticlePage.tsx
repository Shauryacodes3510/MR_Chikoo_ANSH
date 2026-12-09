import type { ReactNode } from "react";
import JsonLd from "@/components/JsonLd";
import type { CtaMedium } from "@/lib/cta";
import { getHeadings, type ContentEntry, type ContentMeta } from "@/lib/content";
import { ArticleMeta, AuthorBox, DraftBanner, RelatedList, Sources, TableOfContents } from "./ArticleParts";
import { TLDR } from "./blocks";
import Breadcrumbs from "./Breadcrumbs";
import CTA from "./CTA";
import FAQ from "./FAQ";
import MdxContent, { bodyHasFaq } from "./MdxContent";
import SiteChrome from "./SiteChrome";
import type { Crumb } from "./schema";

/**
 * Shared layout for blog posts, comparison pages and best-of pages:
 * breadcrumbs → H1 → last updated → TL;DR → author → TOC → body → FAQ → sources → CTA → related.
 */
export default function ArticlePage({
  entry,
  crumbs,
  medium,
  schemas,
  tldrLabel = "TL;DR",
  beforeBody,
  related,
  relatedTitle = "Keep reading",
  updatedLabel,
}: {
  entry: ContentEntry;
  crumbs: Crumb[];
  medium: CtaMedium;
  schemas: Record<string, unknown>[];
  tldrLabel?: string;
  beforeBody?: ReactNode;
  related: ContentMeta[];
  relatedTitle?: string;
  updatedLabel?: string;
}) {
  const faqInBody = bodyHasFaq(entry.body);
  const showFaq = entry.faqs.length > 0;
  const headings = getHeadings(entry.body);
  const context = { medium, campaign: entry.slug, faqs: entry.faqs };

  return (
    <SiteChrome campaign={entry.slug}>
      <article className="mx-auto max-w-3xl px-5 pt-8 md:px-8">
        <DraftBanner draft={entry.draft} />
        <Breadcrumbs items={crumbs} currentPath={entry.path} />
        <header className="mt-6">
          <h1 className="font-heading text-3xl md:text-5xl font-extrabold leading-tight tracking-tight text-slate-900">
            {entry.title}
          </h1>
          <ArticleMeta entry={entry} label={updatedLabel} />
        </header>

        {entry.tldr && (
          <TLDR label={tldrLabel}>
            <p>{entry.tldr}</p>
          </TLDR>
        )}
        <AuthorBox authorKey={entry.author} />
        {beforeBody}
        <TableOfContents headings={headings} hasFaq={showFaq && !faqInBody} />

        <div>
          <MdxContent source={entry.body} context={context} />
        </div>

        {showFaq && !faqInBody && <FAQ items={entry.faqs} />}
        <Sources sources={entry.sources} />
        <CTA variant={entry.cta} medium={medium} campaign={entry.slug} />
        <RelatedList title={relatedTitle} entries={related} />
      </article>
      <JsonLd data={schemas} />
    </SiteChrome>
  );
}
