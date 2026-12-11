import Link from "next/link";
import SiteChrome from "@/components/mdx/SiteChrome";
import Breadcrumbs from "@/components/mdx/Breadcrumbs";
import { ContentCard, HubHeader } from "@/components/mdx/ArticleParts";
import { CLUSTERS, getAllContent, getClustersWithPosts } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "AI Blog for Students: Simple AI Explainers | Mr Chikoo",
  description:
    "Simple, honest explainers on AI for students in India: how ChatGPT works, AI hallucinations, AI for school and careers. Updated regularly by Mr Chikoo.",
  path: "/blog",
});

export default function BlogIndex() {
  const posts = getAllContent("blog");
  const clusters = getClustersWithPosts();
  return (
    <SiteChrome campaign="blog">
      <div className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        <Breadcrumbs items={[{ name: "Blog" }]} currentPath="/blog" />
        <HubHeader
          title="The Mr Chikoo AI Blog"
          intro="Short, honest explainers on AI for students and parents in India. Every post answers one question first, then goes deeper."
        />
        {clusters.length > 0 && (
          <nav aria-label="Blog categories" className="mb-8 flex flex-wrap gap-2">
            {clusters.map((c) => (
              <Link
                key={c}
                href={`/blog/category/${c}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700"
              >
                {CLUSTERS[c].label}
              </Link>
            ))}
          </nav>
        )}
        {posts.length ? (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p) => (
              <ContentCard key={p.slug} entry={p} eyebrow={CLUSTERS[p.cluster].label} />
            ))}
          </div>
        ) : (
          <p className="text-slate-600">New posts are on the way.</p>
        )}
      </div>
    </SiteChrome>
  );
}
