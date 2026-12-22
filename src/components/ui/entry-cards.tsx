import Link from "next/link";
import { pages } from "@/config/pages";
import { services } from "@/config/services";
import type { Guide, Project } from "@/lib/content/collections";
import { Keep } from "./keep-hyphens";
import { formatDate } from "@/lib/format-date";

export function GuideCard({ guide }: { guide: Guide }) {
  return (
    <li className="group relative grid gap-3 border-t border-grey-400 py-7 lg:grid-cols-[2fr_3fr] lg:items-start lg:gap-14">
      <h2 className="display-3">
        <Link
          href={`${pages.ghiduri.path}/${guide.slug}`}
          className="group-hover:text-brand group-hover:underline group-hover:underline-offset-4 after:absolute after:inset-0"
        >
          <Keep>{guide.title}</Keep>
        </Link>
      </h2>
      <div>
        <p className="max-w-[60ch]">
          <Keep>{guide.summary}</Keep>
        </p>
        <p className="mt-2 text-sm text-grey-700">
          Actualizat la <time dateTime={guide.updatedAt}>{formatDate(guide.updatedAt)}</time>
        </p>
      </div>
    </li>
  );
}

export function ProjectCard({ project }: { project: Project }) {
  return (
    <li className="group relative border-t-2 border-brand pt-5">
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
