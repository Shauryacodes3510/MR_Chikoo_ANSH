import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import { compileMDX } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";
import type { CtaMedium } from "@/lib/cta";
import type { CtaVariant, Faq } from "@/lib/content";
import { Analogy, ChikooSays, ComparisonTable, KeyTakeaways, TLDR } from "./blocks";
import CTA from "./CTA";
import FAQ from "./FAQ";

function A({ href = "", children, ...rest }: ComponentPropsWithoutRef<"a">) {
  const cls = "font-semibold text-blue-600 underline decoration-blue-200 underline-offset-2 hover:decoration-blue-600";
  if (href.startsWith("/") || href.startsWith("#")) {
    return (
      <Link href={href} className={cls} {...rest}>
        {children}
      </Link>
    );
  }
  return (
    <a href={href} className={cls} target="_blank" rel="noopener" {...rest}>
      {children}
    </a>
  );
}

/** Styled HTML elements (no typography plugin needed). */
const elements = {
  h2: (p: ComponentPropsWithoutRef<"h2">) => (
    <h2 className="font-heading mt-12 mb-4 scroll-mt-24 text-2xl md:text-3xl font-extrabold text-slate-900" {...p} />
  ),
  h3: (p: ComponentPropsWithoutRef<"h3">) => (
    <h3 className="font-heading mt-8 mb-3 scroll-mt-24 text-xl font-extrabold text-slate-900" {...p} />
  ),
  p: (p: ComponentPropsWithoutRef<"p">) => <p className="my-4 leading-relaxed text-slate-700" {...p} />,
  ul: (p: ComponentPropsWithoutRef<"ul">) => (
    <ul className="my-4 list-disc space-y-2 pl-6 text-slate-700 marker:text-blue-600" {...p} />
  ),
  ol: (p: ComponentPropsWithoutRef<"ol">) => (
    <ol className="my-4 list-decimal space-y-2 pl-6 text-slate-700 marker:font-bold marker:text-blue-600" {...p} />
  ),
  li: (p: ComponentPropsWithoutRef<"li">) => <li className="leading-relaxed" {...p} />,
  a: A,
  strong: (p: ComponentPropsWithoutRef<"strong">) => <strong className="font-bold text-slate-900" {...p} />,
  blockquote: (p: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote className="my-6 border-l-4 border-blue-600 pl-5 italic text-slate-600" {...p} />
  ),
  table: (p: ComponentPropsWithoutRef<"table">) => (
    <div className="my-6 overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm" {...p} />
    </div>
  ),
  th: (p: ComponentPropsWithoutRef<"th">) => (
    <th className="border-b border-slate-200 bg-slate-50 px-4 py-3 font-bold text-slate-900" {...p} />
  ),
  td: (p: ComponentPropsWithoutRef<"td">) => (
    <td className="border-b border-slate-100 px-4 py-3 align-top text-slate-700" {...p} />
  ),
  code: (p: ComponentPropsWithoutRef<"code">) => (
    <code className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[0.9em] text-slate-800" {...p} />
  ),
  hr: () => <hr className="my-10 border-slate-200" />,
};

export interface MdxContext {
  /** Content type → UTM medium for CTAs. */
  medium: CtaMedium;
  /** Page slug → UTM campaign. */
  campaign: string;
  /** Frontmatter FAQs, used when <FAQ /> is written without items. */
  faqs: Faq[];
}

/** Compile + render an MDX body as a server component. */
export default async function MdxContent({ source, context }: { source: string; context: MdxContext }) {
  const components = {
    ...elements,
    TLDR,
    KeyTakeaways,
    Analogy,
    ComparisonTable,
    ChikooSays,
    CTA: ({ variant, title, text }: { variant?: CtaVariant; title?: string; text?: string }) => (
      <CTA variant={variant} title={title} text={text} medium={context.medium} campaign={context.campaign} />
    ),
    FAQ: ({ title }: { title?: string }) => <FAQ items={context.faqs} title={title} />,
  };

  const { content } = await compileMDX({
    source,
    components,
    options: {
      // Content is ours (repo files); JS expressions stay blocked anyway — components only take string props.
      blockJS: true,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug],
      },
    },
  });
  return content;
}

/** True when the MDX body already places <FAQ /> itself. */
export function bodyHasFaq(source: string): boolean {
  return /<FAQ[\s/>]/.test(source);
}
