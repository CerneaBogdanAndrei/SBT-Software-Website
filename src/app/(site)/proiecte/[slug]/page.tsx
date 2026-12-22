import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { SitePage } from "@/components/layout/site-page";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { pages } from "@/config/pages";
import { getProjects, type Project } from "@/lib/content/collections";
import { MdxContent } from "@/lib/content/render-mdx";
import { quoteHref } from "@/lib/quote-link";
import { buildMetadata } from "@/lib/seo/metadata";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getProjects().map(({ slug }) => ({ slug }));
}

async function findProject(params: Props["params"]): Promise<Project> {
  const { slug } = await params;
  return getProjects().find((project) => project.slug === slug) ?? notFound();
}

const pathOf = (project: Project) => `${pages.proiecte.path}/${project.slug}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = await findProject(params);
  return buildMetadata({
    title: project.title,
    description: project.description,
    path: pathOf(project),
    ogImagePath: `/og/proiect-${project.slug}`,
  });
}

export default async function ProjectPage({ params }: Props) {
  const project = await findProject(params);
  const facts = [
    ["Problema", project.problem],
    ["Ce am construit", project.built],
  ] as const;
  return (
    <SitePage page="proiecte" trail={[{ name: project.title, path: pathOf(project) }]}>
      <PageHero
        title={project.title}
        lead={
          <>
            <p>{project.description}</p>
            {project.client ? <p className="font-bold">Client: {project.client}</p> : null}
          </>
        }
      />
      <div className="container-site section-y">
        <dl className="border-t border-grey-400">
          {facts.map(([term, text]) => (
            <div
              key={term}
              className="grid gap-3 border-b border-grey-400 py-8 lg:grid-cols-[1fr_2fr] lg:gap-14"
            >
              <dt className="display-3">{term}</dt>
              <dd className="max-w-[60ch] text-lg">{text}</dd>
            </div>
          ))}
          {project.result ? (
            <div className="grid gap-3 border-b border-grey-400 py-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
              <dt className="display-3">Rezultatul</dt>
              <dd className="max-w-[60ch] text-lg">
                {project.result.text}
                <span className="mt-2 block text-base text-grey-700">
                  Dovadă: {project.result.evidence}
                </span>
              </dd>
            </div>
          ) : null}
        </dl>
        {project.screenshots.length > 0 ? (
          <ul className="mt-10 grid gap-6 md:grid-cols-2">
            {project.screenshots.map((shot) => (
              <li key={shot.src}>
                <Image
                  src={shot.src}
                  width={shot.width}
                  height={shot.height}
                  alt={shot.alt}
                  sizes="(min-width: 768px) 50vw, 100vw"
                  className="h-auto w-full rounded-lg border border-grey-400"
                />
              </li>
            ))}
          </ul>
        ) : null}
        {project.body.trim() ? (
          <div className="mt-12 max-w-[68ch]">
            <MdxContent source={project.body} />
          </div>
        ) : null}
        <p className="mt-12">
          <strong>Tehnologii:</strong> {project.technologies.join(", ")}
        </p>
        <ButtonLink href={quoteHref(null)} className="mt-8">
          Ai o problemă asemănătoare? Scrie-ne
        </ButtonLink>
      </div>
    </SitePage>
  );
}
