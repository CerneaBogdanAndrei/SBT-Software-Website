import { notFound } from "next/navigation";
import { SitePage } from "@/components/layout/site-page";
import { PageHero } from "@/components/sections/page-hero";
import { ProjectCard } from "@/components/ui/entry-cards";
import { getProjects } from "@/lib/content/collections";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("proiecte");

export default function ProjectsPage() {
  const projects = getProjects();
  if (projects.length === 0) notFound();
  return (
    <SitePage page="proiecte">
      <PageHero
        title="Proiecte livrate"
        lead={<p>Problema, ce am construit și ce s-a schimbat. Rezultatele apar doar cu dovadă.</p>}
      />
      <section aria-label="Lista proiectelor" className="container-site section-y">
        <ul className="grid gap-12 lg:grid-cols-2">
          {projects.map((project) => (
            <ProjectCard key={project.slug} project={project} />
          ))}
        </ul>
      </section>
    </SitePage>
  );
}
