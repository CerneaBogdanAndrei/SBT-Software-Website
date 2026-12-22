import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { PriceTable, StartingPrice } from "@/components/ui/price";
import { pages, type PageId } from "@/config/pages";
import { pricing, type Money } from "@/config/pricing";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("preturi");

const rows: { page: PageId; price: Money | null; dependsOn: string; includes: string }[] = [
  {
    page: "site",
    price: pricing.startingPrices.website,
    dependsOn: "Numărul de pagini, textele și pozele pe care le ai",
    includes: "Pagini, domeniu, email, găzduire, profil Google, instruire",
  },
  {
    page: "software",
    price: pricing.startingPrices.software,
    dependsOn: "Numărul de funcții, integrările, datele de importat",
    includes: "Prima etapă, cu listă de funcții și termen",
  },
  {
    page: "seo",
    price: pricing.startingPrices.seo,
    dependsOn: "Mărimea site-ului și starea lui",
    includes: "Audit, apoi implementare la preț fix",
  },
  {
    page: "service",
    price: pricing.startingPrices.service,
    dependsOn: "Defectul găsit și prețul pieselor",
    includes: "Manoperă, testare, garanție pentru lucrare",
  },
  {
    page: "montaj",
    price: pricing.assembly,
    dependsOn: "Tipul de răcire, carcasa, sistemul de operare",
    includes: "Verificarea listei, asamblare, instalare, teste",
  },
];

export default function PricingPage() {
  return (
    <SitePage page="preturi">
      <PageHero
        tone="paper"
        title="Prețul îl afli înainte să începem"
        lead={
          <p>
            Fiecare ofertă este scrisă și are preț fix. Dacă pe parcurs vrei ceva în plus, primești
            întâi costul și decizi tu.
          </p>
        }
        actions={
          <ButtonLink href={quoteHref("preturi")} tone="accent">
            Cere ofertă
          </ButtonLink>
        }
      />

      <section aria-labelledby="servicii-preturi" className="container-site section-y">
        <h2 id="servicii-preturi" className="display-2">
          Ce intră în preț și ce îl schimbă
        </h2>
        <table className="mt-8 block w-full border-2 border-ink text-left md:table md:border-collapse lg:mt-12">
          <thead className="sr-only md:not-sr-only md:table-header-group">
            <tr className="md:bg-ink md:text-paper">
              <th scope="col" className="p-4">
                Serviciu
              </th>
              <th scope="col" className="p-4">
                Preț
              </th>
              <th scope="col" className="p-4">
                Include
              </th>
              <th scope="col" className="p-4">
                Depinde de
              </th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {rows.map((row) => (
              <tr
                key={row.page}
                className="block border-t-2 border-ink p-5 first:border-t-0 md:table-row md:p-0"
              >
                <th scope="row" className="block md:table-cell md:p-4 md:align-top">
                  <Link
                    href={pages[row.page].path}
                    className="inline-flex min-h-11 items-center display-3 underline underline-offset-4"
                  >
                    {pages[row.page].name}
                  </Link>
                </th>
                <td className="block py-1 text-lg font-bold whitespace-nowrap md:table-cell md:p-4 md:align-top md:leading-11">
                  {row.price ? (
                    <StartingPrice money={row.price} />
                  ) : (
                    <Link
                      href={quoteHref(row.page)}
                      className="inline-flex min-h-11 items-center bg-accent px-3"
                    >
                      <StartingPrice money={null} />
                    </Link>
                  )}
                </td>
                <td className="block py-1 md:table-cell md:p-4 md:align-top">{row.includes}</td>
                <td className="block py-1 md:table-cell md:p-4 md:align-top">
                  <span className="font-bold md:hidden">Depinde de: </span>
                  {row.dependsOn}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="pachete-site" className="border-t-2 border-ink bg-grey-100">
        <div className="container-site section-y">
          <h2 id="pachete-site" className="mb-8 display-2 lg:mb-12">
            Pachete pentru site-uri
          </h2>
          <div className="bg-paper">
            <PriceTable packages={pricing.websitePackages} formHref={quoteHref("site")} />
          </div>
        </div>
      </section>

      <ContactSection
        page="preturi"
        heading="Cere o ofertă scrisă"
        intro={
          <p>Spune-ne ce ai nevoie. Dacă ne lipsește o informație ca să calculăm, te sunăm.</p>
        }
      />
    </SitePage>
  );
}
