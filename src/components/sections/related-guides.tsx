import Link from "next/link";
import { pages } from "@/config/pages";
import type { ServiceId } from "@/config/services";
import { getGuides } from "@/lib/content/collections";

export function RelatedGuides({ service }: { service: ServiceId }) {
  const guides = getGuides().filter((guide) => guide.service === service);
  if (guides.length === 0) return null;
  return (
    <section aria-labelledby="ghiduri-titlu" className="container-site section-y">
      <h2 id="ghiduri-titlu" className="display-2">
        Citește înainte să ne scrii
      </h2>
      <ul className="mt-8 border-b border-grey-400">
        {guides.map((guide) => (
          <li key={guide.slug} className="border-t border-grey-400 py-5">
            <Link
              href={`${pages.ghiduri.path}/${guide.slug}`}
              className="inline-flex min-h-11 items-center display-3 underline underline-offset-4"
            >
              {guide.title}
            </Link>
            <p className="mt-1 max-w-[60ch]">{guide.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
