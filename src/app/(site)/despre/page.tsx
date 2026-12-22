import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { Nameplate } from "@/components/sections/nameplate";
import { PageHero } from "@/components/sections/page-hero";
import { Team } from "@/components/sections/team";
import { ButtonLink } from "@/components/ui/button";
import { company } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { organizationSchema, personSchemas } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("despre");

const work: { page: PageId; text: string }[] = [
  { page: "site", text: "Pagini pentru firme care vor să fie găsite și contactate." },
  { page: "software", text: "Aplicații web, programe interne, integrări și automatizări." },
  { page: "gestiune", text: "Aplicația noastră pentru stocurile și vânzările unui magazin." },
  { page: "seo", text: "Audit, corecturi și lucru lunar pentru vizibilitate în căutări." },
  { page: "service", text: "Diagnosticare, reparații, curățare și recuperare de date." },
  { page: "montaj", text: "Calculatoare montate din piesele tale sau după o configurație." },
];

export default function AboutPage() {
  return (
    <SitePage page="despre" schemas={[organizationSchema(), ...personSchemas()]}>
      <PageHero
        title="Trei parteneri din Galați. Vorbești direct cu noi."
        lead={
          <p>
            Avem părți egale în firmă și ne ocupăm atât de programe, cât și de calculatoare. Suntem
            o firmă nouă, așa că îți arătăm ce am construit, nu o listă de clienți.
          </p>
        }
        aside={
          <Nameplate
            label="Zona în care lucrăm"
            rows={[
              { label: "Baza", value: company.baseLocality },
              { label: "La sediu", value: company.onSiteAreas.join(" și ") },
              { label: "La distanță", value: `Toată ${company.remoteArea}` },
            ]}
          />
        }
      />

      <Team heading="Cine suntem" />

      <section aria-labelledby="decizii-titlu" className="on-ink bg-brand text-paper">
        <div className="container-site grid gap-8 section-y lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <h2 id="decizii-titlu" className="display-2">
            Cum ajunge o decizie la tine
          </h2>
          <ul className="border-t border-accent/50 text-lg">
            <li className="border-b border-accent/50 py-5">
              Un singur partener răspunde de proiectul tău, de la prima discuție până la predare.
            </li>
            <li className="border-b border-accent/50 py-5">
              Prețul și termenul le stabilim împreună, toți trei, înainte să primești oferta.
            </li>
            <li className="border-b border-accent/50 py-5">
              Când apare o schimbare care costă, primești suma în scris și decizi tu dacă mergem mai
              departe.
            </li>
          </ul>
        </div>
      </section>

      <section aria-labelledby="ce-facem-titlu" className="container-site section-y">
        <h2 id="ce-facem-titlu" className="display-2">
          Ce facem
        </h2>
        <ul className="mt-8 grid border-t border-grey-400 sm:grid-cols-2 sm:gap-x-10 lg:mt-12">
          {work.map((item) => (
            <li key={item.page} className="border-b border-grey-400 py-5">
              <Link
                href={pages[item.page].path}
                className="inline-flex min-h-11 items-center display-3 underline underline-offset-4"
              >
                {pages[item.page].name}
              </Link>
              <p className="mt-1">{item.text}</p>
            </li>
          ))}
        </ul>
        <ButtonLink href={quoteHref("despre")} className="mt-10">
          Scrie-ne
        </ButtonLink>
      </section>
    </SitePage>
  );
}
