import Link from "next/link";
import { Accordion, type AccordionItem } from "@/components/ui/accordion";
import { pages, type PageId } from "@/config/pages";

export function Faq({
  items,
  heading = "Întrebări frecvente",
  related = [],
}: {
  items: AccordionItem[];
  heading?: string;
  related?: PageId[];
}) {
  return (
    <section aria-labelledby="intrebari-titlu" className="container-site section-y">
      <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2 id="intrebari-titlu" className="display-2">
            {heading}
          </h2>
          {related.length > 0 ? (
            <ul className="mt-6">
              {related.map((id) => (
                <li key={id}>
                  <Link
                    href={pages[id].path}
                    className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    {pages[id].name}
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
        <Accordion items={items} />
      </div>
    </section>
  );
}
