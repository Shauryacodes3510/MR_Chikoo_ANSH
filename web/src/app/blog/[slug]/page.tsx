import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ArticlePage from "@/components/mdx/ArticlePage";
import { articleSchema } from "@/components/mdx/schema";
import { CLUSTERS, getContent, getRelated, getSlugs, isoDate } from "@/lib/content";
import { buildMetadata } from "@/lib/seo";

type Params = { slug: string };

export const dynamicParams = false;

export function generateStaticParams(): Params[] {
  return getSlugs("blog").map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const post = getContent("blog", slug);
  if (!post) return {};
  return buildMetadata({
    title: post.seoTitle ?? `${post.title} | Mr Chikoo`,
    description: post.description,
    path: post.path,
    type: "article",
    publishedTime: isoDate(post.published),
    modifiedTime: isoDate(post.updated),
  });
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = getContent("blog", slug);
  if (!post) notFound();

  const cluster = CLUSTERS[post.cluster];
  return (
    <ArticlePage
      entry={post}
      medium="blog"
      crumbs={[
        { name: "Blog", path: "/blog" },
        { name: cluster.label, path: `/blog/category/${post.cluster}` },
        { name: post.title },
      ]}
      schemas={[articleSchema(post, "BlogPosting")]}
      related={getRelated(post, 3)}
      relatedTitle={`More on ${cluster.label}`}
    />
  );
}
