import type { Metadata } from "next";
import { BRAND, SITE_URL } from "./site";

export interface BuildMetadataInput {
  /** 50–60 chars, keyword first, brand last. Used as-is (no template). */
  title: string;
  /** 140–160 chars: the answer + a reason to click. */
  description: string;
  /** Path starting with "/", no trailing slash, no query string. */
  path: string;
  /** Absolute URL or site-relative path to a 1200×630 image. Omit to use the route's opengraph-image. */
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
}

/** Absolute canonical URL for a path: https://mrchikoo.com/path (no trailing slash). */
export function absoluteUrl(path = "/"): string {
  const clean = path === "/" ? "" : path.replace(/\/+$/, "").split("?")[0];
  return `${SITE_URL}${clean}`;
}

export function buildMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
}: BuildMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const images = image
    ? [{ url: image, width: 1200, height: 630, alt: title }]
    : undefined;

  return {
    title: { absolute: title },
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: BRAND.name,
      locale: "en_IN",
      type,
      ...(images ? { images } : {}),
      ...(type === "article" && publishedTime ? { publishedTime } : {}),
      ...(type === "article" && modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(images ? { images: images.map((i) => i.url) } : {}),
    },
  };
}
