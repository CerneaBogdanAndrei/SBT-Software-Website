import { describe, expect, it } from "vitest";
import { contentSchemas, getGuides, getProjects, parseEntry } from "@/lib/content/collections";
import { isPageAvailable } from "@/lib/content/availability";
import { buildRss } from "@/lib/seo/rss";

describe("content", () => {
  it("loads guides with valid related links", () => {
    const guides = getGuides();
    const slugs = new Set(guides.map((guide) => guide.slug));
    expect(guides).toHaveLength(5);
    for (const guide of guides) {
      for (const related of guide.related) expect(slugs.has(related)).toBe(true);
    }
  });

  it("rejects invalid frontmatter", () => {
    const source = "---\ntitle: Scurt\nunknown: 1\n---\ntext";
    expect(() => parseEntry(contentSchemas.guide, "gresit", source)).toThrow(
      "Invalid frontmatter in gresit",
    );
  });

  it("requires evidence for project results", () => {
    const shape = contentSchemas.project.shape.result;
    expect(shape.safeParse({ text: "Vânzări mai mari" }).success).toBe(false);
    expect(shape.safeParse(null).success).toBe(true);
  });

  it("hides an empty projects page", () => {
    expect(isPageAvailable("proiecte")).toBe(getProjects().length > 0);
  });

  it("escapes feed content", () => {
    const feed = buildRss({
      title: "A & B",
      description: "<x>",
      url: "https://x.ro",
      feedUrl: "https://x.ro/rss.xml",
      items: [
        { title: "1 < 2", description: "d", url: "https://x.ro/a", publishedAt: "2026-01-02" },
      ],
    });
    expect(feed).toContain("A &amp; B");
    expect(feed).toContain("1 &lt; 2");
    expect(feed).toContain("Fri, 02 Jan 2026");
  });
});
