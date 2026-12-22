import type { Metadata } from "next";
import { brand, siteUrl } from "@/config/brand";
import { pages, type PageId } from "@/config/pages";

export type SeoInput = {
  title: string;
  description: string;
  path: string;
  ogImagePath: string;
  type?: "website" | "article";
  indexable?: boolean;
  publishedAt?: string;
  updatedAt?: string;
};

export function buildMetadata(input: SeoInput): Metadata {
  const fullTitle = `${input.title} | ${brand.name}`;
  const image = { url: input.ogImagePath, width: 1200, height: 630, alt: input.title };
  const shared = {
    title: fullTitle,
    description: input.description,
    url: input.path,
    siteName: brand.name,
    locale: "ro_RO",
    images: [image],
  };
  return {
    metadataBase: new URL(siteUrl),
    title: { absolute: fullTitle },
    description: input.description,
    alternates: { canonical: input.path },
    robots: input.indexable === false ? { index: false, follow: true } : undefined,
    openGraph:
      input.type === "article"
        ? {
            ...shared,
            type: "article",
            publishedTime: input.publishedAt,
            modifiedTime: input.updatedAt,
          }
        : { ...shared, type: "website" },
    twitter: { card: "summary_large_image", title: fullTitle, description: input.description },
  };
}

export function pageMetadata(id: PageId): Metadata {
  const page = pages[id];
  return buildMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    ogImagePath: `/og/${id}`,
  });
}
