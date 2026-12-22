import { notFound } from "next/navigation";
import { SitePage } from "@/components/layout/site-page";
import { PageHero } from "@/components/sections/page-hero";
import { GuideCard } from "@/components/ui/entry-cards";
import { getGuides } from "@/lib/content/collections";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = {
  ...pageMetadata("ghiduri"),
  alternates: { canonical: "/ghiduri", types: { "application/rss+xml": "/ghiduri/rss.xml" } },
};

export default function GuidesPage() {
  const guides = getGuides();
  if (guides.length === 0) notFound();
  return (
    <SitePage page="ghiduri">
      <PageHero
        tone="paper"
        title="Ghiduri practice"
        lead={
          <p>
            Răspunsuri scurte pentru firme care vor un site sau un program și pentru oameni cu un
            laptop stricat.
          </p>
        }
      />
      <section aria-label="Lista ghidurilor" className="container-site section-y">
        <ul className="border-b-2 border-ink">
          {guides.map((guide) => (
            <GuideCard key={guide.slug} guide={guide} />
          ))}
        </ul>
        <a
          href="/ghiduri/rss.xml"
          className="mt-6 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
        >
          Flux RSS
        </a>
      </section>
    </SitePage>
  );
}
