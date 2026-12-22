import Link from "next/link";
import { pages } from "@/config/pages";
import { services } from "@/config/services";
import type { Guide, Project } from "@/lib/content/collections";
import { formatDate } from "@/lib/format-date";
import { Icon } from "./icon";

export function GuideCard({ guide }: { guide: Guide }) {
  return (
    <li className="group relative grid gap-3 border-t-2 border-ink py-7 transition-colors duration-150 hover:bg-accent lg:grid-cols-[2fr_3fr_auto] lg:items-start lg:gap-10 lg:px-4">
      <h2 className="display-3">
        <Link href={`${pages.ghiduri.path}/${guide.slug}`} className="after:absolute after:inset-0">
          {guide.title}
        </Link>
      </h2>
      <div>
        <p className="max-w-[60ch]">{guide.summary}</p>
        <p className="mt-2 text-sm text-grey-700 group-hover:text-ink">
          Actualizat la <time dateTime={guide.updatedAt}>{formatDate(guide.updatedAt)}</time>
        </p>
      </div>
      <Icon name="arrow" className="hidden size-6 lg:block" />
    </li>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <li className="group relative border-t-4 border-ink pt-5">
      <p className="font-semibold text-grey-700">{services[project.service].label}</p>
      <h2 className="mt-1 display-2">
        <Link
          href={`${pages.proiecte.path}/${project.slug}`}
          className="group-hover:underline after:absolute after:inset-0"
        >
          {project.title}
        </Link>
      </h2>
      <p className="mt-3 max-w-[56ch] text-lg">{project.description}</p>
    </li>
  );
}
