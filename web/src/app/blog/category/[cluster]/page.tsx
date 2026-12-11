import type { Metadata } from "next";
import { notFound } from "next/navigation";
import SiteChrome from "@/components/mdx/SiteChrome";
import Breadcrumbs from "@/components/mdx/Breadcrumbs";
import { ContentCard, HubHeader } from "@/components/mdx/ArticleParts";
import { CLUSTERS, getBlogPostsByCluster, getClustersWithPosts, type Cluster } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

type Params = { cluster: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getClustersWithPosts().map((cluster) => ({ cluster }));
}

function isCluster(c: string): c is Cluster {
  return c in CLUSTERS;
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { cluster } = await params;
  if (!isCluster(cluster)) return {};
  const c = CLUSTERS[cluster];
  return buildMetadata({
    title: `${c.label}: AI Explainers for Students | Mr Chikoo`,
    description: `${c.description} Free, simple guides from Mr Chikoo, the gamified AI-learning app for students in India.`,
    path: `/blog/category/${cluster}`,
  });
}

export default async function BlogCategoryPage({ params }: { params: Promise<Params> }) {
  const { cluster } = await params;
  if (!isCluster(cluster)) notFound();
  const posts = getBlogPostsByCluster(cluster);
  if (!posts.length) notFound();
  const c = CLUSTERS[cluster];
  const path = `/blog/category/${cluster}`;

  return (
    <SiteChrome campaign={`category-${cluster}`}>
      <div className="mx-auto max-w-6xl px-5 pt-8 md:px-8">
        <Breadcrumbs items={[{ name: "Blog", path: "/blog" }, { name: c.label }]} currentPath={path} />
        <HubHeader title={c.label} intro={c.description} />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((p) => (
            <ContentCard key={p.slug} entry={p} />
          ))}
        </div>
      </div>
    </SiteChrome>
  );
}
