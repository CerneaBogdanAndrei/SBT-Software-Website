import { brand } from "@/config/brand";
import { pages } from "@/config/pages";
import { getGuides } from "@/lib/content/collections";
import { buildRss } from "@/lib/seo/rss";
import { absoluteUrl } from "@/lib/seo/structured-data";

export const dynamic = "force-static";

export function GET() {
  const feed = buildRss({
    title: `${pages.ghiduri.name} | ${brand.name}`,
    description: pages.ghiduri.description,
    url: absoluteUrl(pages.ghiduri.path),
    feedUrl: absoluteUrl(`${pages.ghiduri.path}/rss.xml`),
    items: getGuides().map((guide) => ({
      title: guide.title,
      description: guide.summary,
      url: absoluteUrl(`${pages.ghiduri.path}/${guide.slug}`),
      publishedAt: guide.publishedAt,
    })),
  });
  return new Response(feed, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
