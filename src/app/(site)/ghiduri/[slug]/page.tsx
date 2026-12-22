import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SitePage } from "@/components/layout/site-page";
import { ButtonLink } from "@/components/ui/button";
import { brand } from "@/config/brand";
import { publicTeam } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import type { ServiceId } from "@/config/services";
import { getGuides, type Guide } from "@/lib/content/collections";
import { MdxContent } from "@/lib/content/render-mdx";
import { formatDate } from "@/lib/format-date";
import { Keep } from "@/components/ui/keep-hyphens";
import { quoteHref } from "@/lib/quote-link";
import { buildMetadata } from "@/lib/seo/metadata";
import { articleSchema } from "@/lib/seo/structured-data";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getGuides().map(({ slug }) => ({ slug }));
}

const servicePages: Record<ServiceId, PageId> = {
  site: "site",
  software: "software",
  gestiune: "gestiune",
  seo: "seo",
  service: "service",
  montaj: "montaj",
  pachet: "oferta",
  altceva: "contact",
};

async function findGuide(params: Props["params"]): Promise<Guide> {
  const { slug } = await params;
  return getGuides().find((guide) => guide.slug === slug) ?? notFound();
}

const pathOf = (guide: Guide) => `${pages.ghiduri.path}/${guide.slug}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const guide = await findGuide(params);
  return buildMetadata({
    title: guide.title,
    description: guide.description,
    path: pathOf(guide),
    ogImagePath: `/og/ghid-${guide.slug}`,
    type: "article",
    publishedAt: guide.publishedAt,
    updatedAt: guide.updatedAt,
  });
}

export default async function GuidePage({ params }: Props) {
  const guide = await findGuide(params);
  const author = publicTeam.find((person) => person.id === guide.authorId)?.name ?? null;
  const related = getGuides().filter((entry) => guide.related.includes(entry.slug));
  const servicePage = servicePages[guide.service];
  return (
    <SitePage
      page="ghiduri"
      trail={[{ name: guide.title, path: pathOf(guide) }]}
      schemas={[
        articleSchema({
          title: guide.title,
          description: guide.description,
          path: pathOf(guide),
          publishedAt: guide.publishedAt,
          updatedAt: guide.updatedAt,
          author,
          imagePath: `/og/ghid-${guide.slug}`,
        }),
      ]}
    >
      <article>
        <header className="bg-accent">
          <div className="container-site py-10 lg:py-16">
            <h1 className="max-w-[22ch] display-1">
              <Keep>{guide.title}</Keep>
            </h1>
            <p className="mt-6 max-w-[60ch] text-lg sm:text-xl">
              <Keep>{guide.summary}</Keep>
            </p>
            <p className="mt-6 text-sm font-semibold">
              {author ?? `Echipa ${brand.name}`} · Publicat la{" "}
              <time dateTime={guide.publishedAt}>{formatDate(guide.publishedAt)}</time>
              {guide.updatedAt !== guide.publishedAt ? (
                <>
                  {" "}
                  · Actualizat la{" "}
                  <time dateTime={guide.updatedAt}>{formatDate(guide.updatedAt)}</time>
                </>
              ) : null}
            </p>
          </div>
        </header>
        <div className="container-site grid grid-cols-[minmax(0,1fr)] gap-12 py-12 lg:grid-cols-[minmax(0,68ch)_1fr] lg:gap-20 lg:py-16">
          <MdxContent source={guide.body} />
          <aside aria-label="Mai departe" className="lg:sticky lg:top-28 lg:self-start">
            <div className="rounded-lg bg-accent p-6">
              <p className="display-3">{pages[servicePage].name}</p>
              <p className="mt-2">Te putem ajuta noi. Spune-ne care e situația.</p>
              <ButtonLink href={quoteHref(servicePage)} className="mt-5 w-full">
                Scrie-ne
              </ButtonLink>
              <Link
                href={pages[servicePage].path}
                className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
              >
                Vezi serviciul
              </Link>
            </div>
            {related.length > 0 ? (
              <nav aria-label="Ghiduri înrudite" className="mt-8">
                <ul className="border-b border-grey-400">
                  {related.map((entry) => (
                    <li key={entry.slug} className="border-t border-grey-400">
                      <Link
                        href={pathOf(entry)}
                        className="flex min-h-12 items-center py-3 font-semibold hover:underline"
                      >
                        {entry.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
          </aside>
        </div>
      </article>
    </SitePage>
  );
}
