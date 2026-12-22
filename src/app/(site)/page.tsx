import Link from "next/link";
import type { ReactNode } from "react";
import { QuoteDocument } from "@/components/demo/quote-document";
import { RepairTicket } from "@/components/demo/repair-ticket";
import { SearchComparison } from "@/components/demo/search-comparison";
import { StockWindow } from "@/components/demo/stock-window";
import { HeroTool } from "@/components/home/hero-tool";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { StoreAppProof } from "@/components/sections/store-app-proof";
import { Team } from "@/components/sections/team";
import { ButtonLink } from "@/components/ui/button";
import { CallButton } from "@/components/ui/contact-buttons";
import { Keep } from "@/components/ui/keep-hyphens";
import { StartingPrice } from "@/components/ui/price";
import { brand } from "@/config/brand";
import { pages, type PageId } from "@/config/pages";
import { pricing, type Money } from "@/config/pricing";
import { homeFaq } from "@/content/home-faq";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { localBusinessSchema, organizationSchema, websiteSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("home");

const steps = [
  {
    title: "Discutăm",
    text: "Ne spui ce vrei să rezolvi. Dacă nu te putem ajuta, îți spunem din prima discuție.",
  },
  {
    title: "Primești prețul",
    text: "O ofertă scrisă, cu preț fix și cu lista exactă a lucrurilor incluse.",
  },
  {
    title: "Livrăm pe etape",
    text: "Vezi lucrarea pe parcurs și ceri modificări cât timp sunt ușor de făcut.",
  },
  {
    title: "Întreținem",
    text: "După lansare facem actualizări și copii de siguranță, dacă vrei să rămânem alături.",
  },
];

function ServiceLink({
  page,
  price = null,
  children,
}: {
  page: PageId;
  price?: Money | null;
  children: ReactNode;
}) {
  return (
    <Link
      href={pages[page].path}
      className="inline-flex min-h-11 flex-wrap items-center gap-x-2 font-semibold underline underline-offset-4 hover:decoration-2"
    >
      {children}
      {price ? (
        <span>
          (<StartingPrice money={price} />)
        </span>
      ) : null}
    </Link>
  );
}

export default function HomePage() {
  return (
    <SitePage page="home" schemas={[organizationSchema(), websiteSchema(), localBusinessSchema()]}>
      <section className="page-hero hero-tool bg-accent text-ink">
        <div className="container-site grid gap-6 pt-6 pb-12 sm:gap-10 sm:pt-12 lg:grid-cols-[5fr_7fr] lg:items-center lg:gap-14 lg:pb-16">
          <div>
            <h1 className="display-1 lg:text-[clamp(2.75rem,3.9vw,3.625rem)]">
              <Keep>Site-uri, aplicații și service IT pentru firme din Galați și Brăila</Keep>
            </h1>
            <p className="mt-3 max-w-[44ch] sm:mt-5 sm:text-lg">
              Vorbești direct cu cel care îți face proiectul și primești prețul în scris înainte să
              începem.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2 max-[22rem]:grid-cols-1 sm:mt-6 sm:flex sm:flex-wrap sm:gap-3 [&>a]:px-3 sm:[&>a]:px-5">
              <ButtonLink href={quoteHref("home")}>Cere ofertă</ButtonLink>
              {brand.phone ? (
                <CallButton page="home" service="service" tone="outline" label="Sună la service" />
              ) : (
                <ButtonLink href={pages.service.path} tone="outline">
                  Calculator stricat?
                </ButtonLink>
              )}
            </div>
          </div>
          <HeroTool />
        </div>
      </section>

      <section aria-labelledby="site-titlu" className="bg-paper">
        <div className="container-site grid gap-x-14 gap-y-4 py-10 lg:grid-cols-[5fr_7fr] lg:py-14">
          <h2 id="site-titlu" className="display-3">
            Site-ul tău pornește de la ce caută clienții
          </h2>
          <div className="max-w-[60ch]">
            <p>
              <Keep>
                Exemplul de sus arată doar direcția. Site-ul real îl facem cu serviciile, pozele și
                textele firmei tale.
              </Keep>
            </p>
            <ServiceLink page="site" price={pricing.startingPrices.website}>
              Ce primești la un site pentru firmă
            </ServiceLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="aplicatii-titlu" className="bg-grey-100">
        <div className="container-site section-y">
          <div className="grid gap-x-14 gap-y-4 lg:grid-cols-[7fr_5fr] lg:items-end">
            <h2 id="aplicatii-titlu" className="max-w-[17ch] display-2">
              O aplicație în locul caietului și al fișierelor Excel
            </h2>
            <p className="max-w-[46ch] text-lg">
              Stocuri, comenzi, programări: pui datele într-un singur loc și vezi ce ai de făcut
              azi. O construim după cum lucrează firma ta.
            </p>
          </div>
          <StockWindow className="mt-8 lg:mt-12" />
          <div className="mt-5 flex flex-wrap gap-x-10">
            <ServiceLink page="software" price={pricing.startingPrices.software}>
              Software la comandă
            </ServiceLink>
            <ServiceLink page="gestiune">Program de gestiune pentru magazine</ServiceLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="cautari-titlu" className="on-ink bg-brand text-paper">
        <div className="container-site grid gap-10 section-y lg:grid-cols-[7fr_5fr] lg:items-center lg:gap-16">
          <div className="order-last lg:order-first">
            <SearchComparison />
          </div>
          <div>
            <h2 id="cautari-titlu" className="display-2">
              Clientul să înțeleagă din căutare ce faci
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg">
              Verificăm de ce nu apari în Google și în răspunsurile asistenților AI, apoi reparăm ce
              te ține pe loc. Poziția nu o poate garanta nimeni.
            </p>
            <div className="mt-6 flex flex-col items-start gap-2">
              <ButtonLink href={pages["verificare-site"].path} tone="accent">
                Verifică gratuit un site
              </ButtonLink>
              <ServiceLink page="seo" price={pricing.startingPrices.seo}>
                Ce include serviciul SEO
              </ServiceLink>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="calculatoare-titlu" className="bg-paper">
        <div className="container-site grid gap-10 section-y lg:grid-cols-[6fr_5fr] lg:items-center lg:gap-20">
          <div>
            <h2 id="calculatoare-titlu" className="max-w-[14ch] display-1">
              Ți s-a stricat calculatorul?
            </h2>
            <p className="mt-5 max-w-[46ch] text-lg">
              <Keep>
                Îl diagnosticăm, îți spunem prețul și îl reparăm doar după ce ești de acord.
              </Keep>
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
              <CallButton page="home" service="service" />
              <ServiceLink page="service" price={pricing.startingPrices.service}>
                Vezi ce poți verifica singur
              </ServiceLink>
              <ServiceLink page="montaj">Montaj de calculatoare noi</ServiceLink>
            </div>
          </div>
          <RepairTicket />
        </div>
      </section>

      <StoreAppProof />

      <section aria-labelledby="lucru-titlu" className="bg-grey-100">
        <div className="container-site grid gap-10 section-y lg:grid-cols-[5fr_6fr] lg:items-start lg:gap-20">
          <div className="order-last lg:sticky lg:top-28 lg:order-first">
            <QuoteDocument />
          </div>
          <div>
            <h2 id="lucru-titlu" className="display-2">
              Știi ce primești înainte să plătești
            </h2>
            <ol className="mt-8">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-9 before:absolute before:top-11 before:bottom-0 before:left-[1.3125rem] before:w-0.5 before:bg-brand last:pb-0 last:before:hidden"
                >
                  <span
                    aria-hidden="true"
                    className="grid size-11 place-items-center rounded-full bg-brand font-display text-xl font-bold text-paper"
                  >
                    {index + 1}
                  </span>
                  <div className="pt-1.5">
                    <h3 className="display-3">{step.title}</h3>
                    <p className="mt-1 max-w-[52ch] text-grey-700">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <Team heading="Cu cine vorbești" />
      <Faq items={homeFaq} related={["despre", "termeni-service"]} />
      <ContactSection
        page="home"
        heading="Spune-ne ce ai nevoie"
        intro={
          <p>Scrie câteva propoziții și te sunăm noi. Nu îți cerem documente sau specificații.</p>
        }
      />
    </SitePage>
  );
}
