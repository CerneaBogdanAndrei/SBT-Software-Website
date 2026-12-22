import { isPublished, type PageId } from "@/config/pages";
import { getGuides, getProjects } from "./collections";

export function isPageAvailable(id: PageId): boolean {
  if (!isPublished(id)) return false;
  if (id === "proiecte") return getProjects().length > 0;
  if (id === "ghiduri") return getGuides().length > 0;
  return true;
}
