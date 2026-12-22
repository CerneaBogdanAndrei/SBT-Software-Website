import { pages, type PageId } from "@/config/pages";

export type Crumb = { name: string; path: string };

export function crumbsFor(id: PageId): Crumb[] {
  const page = pages[id];
  const parents = page.parent ? crumbsFor(page.parent) : [];
  return [...parents, { name: page.name, path: page.path }];
}
