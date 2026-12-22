import { brand, siteUrl } from "@/config/brand";
import { company, publicTeam } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import type { Crumb } from "./breadcrumbs";

type SchemaValue = string | number | boolean | SchemaValue[] | { [key: string]: SchemaValue };
type LooseValue = SchemaValue | null | undefined | LooseValue[] | { [key: string]: LooseValue };
export type SchemaNode = { "@type": string | string[]; [key: string]: SchemaValue | string[] };

function compact(value: LooseValue): SchemaValue | undefined {
  if (value === null || value === undefined || value === "") return undefined;
  if (Array.isArray(value)) {
    const items = value.map(compact).filter((item): item is SchemaValue => item !== undefined);
    return items.length > 0 ? items : undefined;
  }
  if (typeof value === "object") {
    const entries = Object.entries(value).flatMap(([key, item]) => {
      const compacted = compact(item);
      return compacted === undefined ? [] : [[key, compacted] as const];
    });
    return entries.length > 0 ? Object.fromEntries(entries) : undefined;
  }
  return value;
}

function node(type: string, fields: Record<string, LooseValue>): SchemaNode {
  return { "@type": type, ...(compact(fields) as Record<string, SchemaValue> | undefined) };
}

export const absoluteUrl = (path: string) => new URL(path, siteUrl).toString();

const organizationId = `${siteUrl}/#organizatie`;
const businessId = `${siteUrl}/#firma`;

export function organizationSchema(): SchemaNode {
  return node("Organization", {
    "@id": organizationId,
    name: brand.name,
    legalName: company.legalName,
    url: siteUrl,
    logo: absoluteUrl("/logo.png"),
    email: brand.email,
    telephone: brand.phone,
    taxID: company.cui,
  });
}

export function websiteSchema(): SchemaNode {
  return node("WebSite", {
    "@id": `${siteUrl}/#site`,
    name: brand.name,
    url: siteUrl,
    inLanguage: "ro",
    publisher: { "@id": organizationId },
  });
}

export function localBusinessSchema(): SchemaNode {
  const address = company.visitAddress;
  return node("LocalBusiness", {
    "@id": businessId,
    name: brand.name,
    url: siteUrl,
    image: absoluteUrl("/logo.png"),
    telephone: brand.phone,
    email: brand.email,
    parentOrganization: { "@id": organizationId },
    address: address
      ? {
          "@type": "PostalAddress",
          streetAddress: address.street,
          addressLocality: address.locality,
          postalCode: address.postalCode,
          addressCountry: "RO",
        }
      : { "@type": "PostalAddress", addressLocality: company.baseLocality, addressCountry: "RO" },
    areaServed: company.onSiteAreas.map((name) => ({ "@type": "City", name })),
    openingHoursSpecification: company.openingHours?.map((hours) => ({
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [...hours.days],
      opens: hours.opens,
      closes: hours.closes,
    })),
  });
}

export function serviceSchema(id: PageId, input: { type: string; areas?: string[] }): SchemaNode {
  const page = pages[id];
  return node("Service", {
    "@id": `${absoluteUrl(page.path)}#serviciu`,
    name: page.name,
    serviceType: input.type,
    description: page.description,
    url: absoluteUrl(page.path),
    provider: { "@id": organizationId, "@type": "Organization", name: brand.name },
    areaServed: input.areas ?? [company.remoteArea],
  });
}

export function breadcrumbSchema(crumbs: Crumb[]): SchemaNode {
  return node("BreadcrumbList", {
    itemListElement: crumbs.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: absoluteUrl(crumb.path),
    })),
  });
}

export function personSchemas(): SchemaNode[] {
  return publicTeam.map((person) =>
    node("Person", {
      name: person.name,
      jobTitle: person.role,
      email: person.email,
      telephone: person.phone,
      image: person.photo ? absoluteUrl(person.photo.src) : null,
      worksFor: { "@id": organizationId },
    }),
  );
}

export function articleSchema(input: {
  title: string;
  description: string;
  path: string;
  publishedAt: string;
  updatedAt: string;
  author: string | null;
  imagePath: string;
}): SchemaNode {
  return node("Article", {
    headline: input.title,
    description: input.description,
    url: absoluteUrl(input.path),
    mainEntityOfPage: absoluteUrl(input.path),
    image: absoluteUrl(input.imagePath),
    datePublished: input.publishedAt,
    dateModified: input.updatedAt,
    inLanguage: "ro",
    author: input.author
      ? { "@type": "Person", name: input.author }
      : { "@type": "Organization", "@id": organizationId, name: brand.name },
    publisher: { "@type": "Organization", "@id": organizationId, name: brand.name },
  });
}

export function serializeJsonLd(nodes: SchemaNode[]): string {
  return JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(
    /</g,
    "\\u003c",
  );
}
