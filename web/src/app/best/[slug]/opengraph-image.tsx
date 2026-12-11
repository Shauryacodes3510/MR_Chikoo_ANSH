import { renderOgImage, OG_CONTENT_TYPE, OG_SIZE } from "@/components/mdx/og";
import { getContent } from "@/lib/content";

export const alt = "Mr Chikoo guide";
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getContent("best", slug);
  return renderOgImage({ title: post?.title ?? "Mr Chikoo Guides", eyebrow: "Mr Chikoo Guide" });
}
