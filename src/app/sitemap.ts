import type { MetadataRoute } from "next";
import { pages, type PageId } from "@/config/pages";
import { isPageAvailable } from "@/lib/content/availability";
import { getGuides, getLegalDocuments, getProjects } from "@/lib/content/collections";
import { absoluteUrl } from "@/lib/seo/structured-data";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const legalDates = new Map(getLegalDocuments().map((entry) => [entry.slug, entry.updatedAt]));
  const fixed = (Object.keys(pages) as PageId[]).filter(isPageAvailable).map((id) => ({
    url: absoluteUrl(pages[id].path),
    lastModified: legalDates.get(id) ?? pages[id].updatedAt,
  }));
  const guides = getGuides().map((entry) => ({
    url: absoluteUrl(`${pages.ghiduri.path}/${entry.slug}`),
    lastModified: entry.updatedAt,
  }));
  const projects = getProjects().map((entry) => ({
    url: absoluteUrl(`${pages.proiecte.path}/${entry.slug}`),
    lastModified: entry.updatedAt,
  }));
  return [...fixed, ...guides, ...projects];
}
