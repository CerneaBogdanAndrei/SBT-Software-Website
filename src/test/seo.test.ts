import { describe, expect, it } from "vitest";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import { getLegalDocuments } from "@/lib/content/collections";
import { findLaunchBlockers } from "@/lib/launch";
import { crumbsFor } from "@/lib/seo/breadcrumbs";
import { pageMetadata } from "@/lib/seo/metadata";
import { buildRobots } from "@/lib/seo/robots";
import {
  articleSchema,
  breadcrumbSchema,
  localBusinessSchema,
  organizationSchema,
  serializeJsonLd,
} from "@/lib/seo/structured-data";

const ids = Object.keys(pages) as PageId[];

describe("page metadata", () => {
  it("has unique titles, descriptions and paths", () => {
    for (const field of ["title", "description", "path"] as const) {
      expect(new Set(ids.map((id) => pages[id][field])).size).toBe(ids.length);
    }
  });

  it.each(ids)("keeps %s within useful lengths", (id) => {
    expect(pages[id].title.length).toBeLessThanOrEqual(60);
    expect(pages[id].description.length).toBeGreaterThanOrEqual(80);
    expect(pages[id].description.length).toBeLessThanOrEqual(165);
  });

  it("sets canonical, Open Graph image and brand", () => {
    const metadata = pageMetadata("site");
    expect(metadata.alternates?.canonical).toBe("/creare-site-galati");
    expect(metadata.title).toEqual({ absolute: `${pages.site.title} | ${brand.name}` });
    expect(JSON.stringify(metadata.openGraph)).toContain("/og/site");
  });
});

describe("structured data", () => {
  it("omits missing fields", () => {
    const text = serializeJsonLd([organizationSchema(), localBusinessSchema()]);
    expect(text).not.toMatch(/null|undefined|""/);
    if (!brand.phone) expect(text).not.toContain("telephone");
    if (!company.openingHours) expect(text).not.toContain("openingHours");
  });

  it("names a logo and an article image", () => {
    expect(serializeJsonLd([organizationSchema()])).toContain('/logo.png"');
    expect(serializeJsonLd([localBusinessSchema()])).toContain('/logo.png"');
  });

  it("contains no ratings or reviews", () => {
    expect(serializeJsonLd([localBusinessSchema()])).not.toMatch(/rating|review/i);
  });

  it("escapes markup", () => {
    const article = articleSchema({
      title: "</script><script>alert(1)</script>",
      description: "d",
      path: "/ghiduri/x",
      publishedAt: "2026-01-01",
      updatedAt: "2026-01-02",
      author: null,
      imagePath: "/og/ghid-x",
    });
    expect(serializeJsonLd([article])).not.toContain("<");
  });

  it("builds an ordered breadcrumb list", () => {
    const schema = breadcrumbSchema(crumbsFor("termeni-service"));
    expect(schema.itemListElement).toMatchObject([
      { position: 1, name: "Acasă" },
      { position: 2, name: "Service calculatoare" },
      { position: 3, name: "Condiții de service" },
    ]);
  });
});

describe("robots", () => {
  it("blocks everything outside production", () => {
    expect(buildRobots(false, "https://x.ro")).toEqual({
      rules: { userAgent: "*", disallow: "/" },
    });
  });

  it("applies separate rules to search and training crawlers", () => {
    const rules = JSON.stringify(
      buildRobots(true, "https://x.ro", { aiSearch: "allow", aiTraining: "block" }),
    );
    expect(rules).toContain('"GPTBot"');
    expect(rules).toMatch(/"OAI-SearchBot".*?"allow":"\/"/);
    expect(rules).toMatch(/"GPTBot".*?"disallow":"\/"/);
  });
});

describe("launch check", () => {
  const documents = getLegalDocuments();
  const complete = {
    brand: { ...brand, domain: "x.ro", email: "a@x.ro", phone: "+40", whatsapp: "+40" },
    company: {
      ...company,
      legalName: "x",
      cui: "x",
      tradeRegisterNumber: "x",
      registeredOffice: "x",
      openingHours: [],
      acceptsVisits: false,
      leadRetentionMonths: { proposed: 12, confirmedByOwner: true },
    },
    documents: documents.map((entry) => ({ ...entry, legalReview: "aprobat" as const })),
  };

  it("passes only when everything is supplied", () => {
    expect(findLaunchBlockers(complete.brand, complete.company, complete.documents, false)).toEqual(
      [],
    );
  });

  it("reports missing data, pending reviews and fixtures", () => {
    const blockers = findLaunchBlockers(
      { ...complete.brand, phone: null },
      { ...complete.company, cui: null },
      complete.documents.map((entry) => ({ ...entry, legalReview: "necesar" as const })),
      true,
    );
    expect(blockers).toHaveLength(2 + documents.length + 1);
  });
});
