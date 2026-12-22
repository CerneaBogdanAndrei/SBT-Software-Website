import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { Nameplate } from "@/components/sections/nameplate";
import { PageHero } from "@/components/sections/page-hero";
import { Steps } from "@/components/sections/steps";
import { StoreAppProof } from "@/components/sections/store-app-proof";
import { Team } from "@/components/sections/team";
import { ButtonLink } from "@/components/ui/button";
import { CallButton } from "@/components/ui/contact-buttons";
import { Icon } from "@/components/ui/icon";
import { StartingPrice } from "@/components/ui/price";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import { pricing, type Money } from "@/config/pricing";
import { homeFaq } from "@/content/home-faq";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { localBusinessSchema, organizationSchema, websiteSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("home");

const entries: {
  page: PageId;
  title: string;
  text: string;
  price: Money | null;
  extra?: PageId;
}[] = [
  {
    page: "site",
    title: "Site-uri și software",
    text: "Un site pe care clienții îl găsesc și îl înțeleg, sau o aplicație făcută după cum lucrează firma ta.",
    price: pricing.startingPrices.website,
    extra: "software",
  },
  {
    page: "seo",
    title: "Vizibilitate în căutări",
    text: "Verificăm de ce nu apari în Google și în răspunsurile asistenților AI, apoi reparăm ce te ține pe loc.",
    price: pricing.startingPrices.seo,
  },
  {
    page: "service",
    title: "Calculatoare",
    text: "Diagnosticăm, reparăm și curățăm laptopuri și PC-uri. Afli prețul înainte de reparație.",
    price: pricing.startingPrices.service,
  },
];

export default function HomePage() {
  return (
    <SitePage page="home" schemas={[organizationSchema(), websiteSchema(), localBusinessSchema()]}>
      <PageHero
        title="Site-uri, aplicații și service IT pentru firme din Galați și Brăila"
        lead={
          <p>
            Suntem trei parteneri. Vorbești direct cu cel care se ocupă de proiectul tău și primești
            prețul în scris înainte să începem.
          </p>
        }
        actions={
          <>
            <ButtonLink href={quoteHref("home")}>Cere ofertă</ButtonLink>
            {brand.phone ? (
              <CallButton page="home" service="service" tone="outline" label="Sună la service" />
            ) : (
              <ButtonLink href={pages.service.path} tone="outline">
                Ai un calculator stricat?
              </ButtonLink>
            )}
          </>
        }
        aside={
          <Nameplate
            label="Pe scurt"
            rows={[
              { label: "La sediu", value: company.onSiteAreas.join(" și ") },
              { label: "La distanță", value: `Toată ${company.remoteArea}` },
              { label: "Preț", value: "Fix, stabilit înainte de start" },
              { label: "Codul", value: "Al tău, după plata integrală" },
            ]}
          />
        }
      />

      <section aria-labelledby="servicii-titlu" className="container-site section-y">
        <h2 id="servicii-titlu" className="display-2">
          Cu ce te ajutăm
        </h2>
        <ul className="mt-8 border-b-2 border-ink lg:mt-12">
          {entries.map((entry) => (
            <li
              key={entry.page}
              className="group relative grid gap-x-8 gap-y-3 border-t-2 border-ink py-7 transition-colors duration-150 hover:bg-accent lg:grid-cols-[5fr_5fr_auto] lg:items-center lg:px-4 lg:py-9"
            >
              <h3 className="display-2">
                <Link href={pages[entry.page].path} className="after:absolute after:inset-0">
                  {entry.title}
                </Link>
              </h3>
              <div className="max-w-[48ch]">
                <p className="text-lg">{entry.text}</p>
                {entry.extra ? (
                  <Link
                    href={pages[entry.extra].path}
                    className="relative z-10 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
                  >
                    {pages[entry.extra].name}
                  </Link>
                ) : null}
              </div>
              <div className="flex items-center justify-between gap-5 font-bold">
                {entry.price ? (
                  <span>
                    <StartingPrice money={entry.price} />
                  </span>
                ) : null}
                <span className="grid size-12 place-items-center bg-ink text-accent transition-transform duration-200 ease-sign group-hover:translate-x-1">
                  <Icon name="arrow" />
                </span>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <StoreAppProof />

      <Steps
        heading="Cum lucrăm"
        intro="Aceiași pași pentru un site de câteva pagini și pentru o aplicație mai mare."
        steps={[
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
        ]}
      />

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
