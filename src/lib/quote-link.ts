import { defaultItemFor } from "@/config/offers";
import { pages, type PageId } from "@/config/pages";
import { offerParameter } from "@/lib/offer/summary";

export const formAnchor = "formular";

const pagesWithForm: ReadonlySet<PageId> = new Set([
  "home",
  "site",
  "software",
  "seo",
  "service",
  "contact",
  "gestiune",
  "montaj",
  "preturi",
  "oferta",
]);

export function hasForm(page: PageId): boolean {
  return pagesWithForm.has(page);
}

export function quoteHref(page: PageId | null): string {
  return page && hasForm(page)
    ? `${pages[page].path}#${formAnchor}`
    : `${pages.contact.path}#${formAnchor}`;
}

export function offerHref(itemId?: string): string {
  return itemId ? `${pages.oferta.path}?${offerParameter}=${itemId}` : pages.oferta.path;
}

export function offerHrefFrom(page: PageId | null): string {
  if (page === "oferta") return quoteHref(page);
  const service = page ? pages[page].service : null;
  return offerHref(service ? defaultItemFor[service] : undefined);
}
