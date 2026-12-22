import { pages, type PageId } from "@/config/pages";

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
]);

export function hasForm(page: PageId): boolean {
  return pagesWithForm.has(page);
}

export function quoteHref(page: PageId | null): string {
  return page && hasForm(page)
    ? `${pages[page].path}#${formAnchor}`
    : `${pages.contact.path}#${formAnchor}`;
}
