type FeedItem = { title: string; description: string; url: string; publishedAt: string };
type Feed = { title: string; description: string; url: string; feedUrl: string; items: FeedItem[] };

const xmlEntities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
};

const xml = (value: string) =>
  value.replace(/[&<>"']/g, (character) => xmlEntities[character] ?? character);

export function buildRss(feed: Feed): string {
  const items = feed.items.map(
    (item) =>
      `<item><title>${xml(item.title)}</title><link>${xml(item.url)}</link><guid>${xml(item.url)}</guid><pubDate>${new Date(item.publishedAt).toUTCString()}</pubDate><description>${xml(item.description)}</description></item>`,
  );
  return `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel><title>${xml(feed.title)}</title><link>${xml(feed.url)}</link><atom:link href="${xml(feed.feedUrl)}" rel="self" type="application/rss+xml"/><description>${xml(feed.description)}</description><language>ro</language>${items.join("")}</channel></rss>`;
}
