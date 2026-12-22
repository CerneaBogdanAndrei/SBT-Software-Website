import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { RelatedGuides } from "@/components/sections/related-guides";
import { PageHero } from "@/components/sections/page-hero";
import { Steps } from "@/components/sections/steps";
import { ButtonLink } from "@/components/ui/button";
import { CallButton } from "@/components/ui/contact-buttons";
import { PriceTable } from "@/components/ui/price";
import { company } from "@/config/company";
import { pages } from "@/config/pages";
import { pricing } from "@/config/pricing";
import { websiteFaq } from "@/content/website-faq";
import { SitePreview } from "@/components/home/site-preview";
import { CheckList } from "@/components/ui/check-list";
import { Keep } from "@/components/ui/keep-hyphens";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { serviceSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("site");

const included = [
  ["Pagini", "Acasă, servicii, despre, contact. Scriem textele împreună cu tine."],
  ["Domeniu", "Îl înregistrăm pe numele firmei tale, nu pe al nostru."],
  ["Email", "Adrese pe domeniul tău, de tipul office@firma-ta.ro."],
  ["Găzduire", "Site rapid, cu HTTPS și copii de siguranță."],
  [
    "Profil Google",
    "Configurăm Google Business Profile, ca să apari pe hartă cu program și telefon.",
  ],
  ["Instruire", "Îți arătăm cum modifici programul, textele și pozele."],
] as const;

const needed = [
  "Ce servicii oferi și în ce zonă",
  "Telefonul, adresa și programul firmei",
  "Logo-ul, dacă ai unul",
  "Câteva poze reale: sediul, echipa, lucrările",
  "O persoană care poate aproba textele",
];

export default function WebsitesPage() {
  return (
    <SitePage
      page="site"
      schemas={[serviceSchema("site", { type: "Creare site web", areas: company.onSiteAreas })]}
    >
      <PageHero
        visual={<SitePreview trade="salon" name="Numele firmei tale" />}
        title="Clienții te caută pe internet. Fă-i să te găsească."
        lead={
          <p>
            Când cineva caută ce vinzi tu și nu îți găsește firma, sună la altcineva. Facem site-uri
            pentru firme din {company.onSiteAreas.join(" și ")} care arată ce faci, unde ești și cum
            te contactează.
          </p>
        }
        actions={
          <>
            <ButtonLink href={quoteHref("site")}>Cere ofertă</ButtonLink>
            <CallButton page="site" service="site" tone="outline" />
          </>
        }
      />

      <section aria-labelledby="inclus-titlu" className="container-site section-y">
        <h2 id="inclus-titlu" className="display-2">
          Ce primești
        </h2>
        <dl className="mt-8 grid border-t border-grey-400 sm:grid-cols-2 sm:gap-x-14 lg:mt-12">
          {included.map(([term, description]) => (
            <div
              key={term}
              className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-grey-400 py-5"
            >
              <dt className="font-bold">{term}</dt>
              <dd>
                <Keep>{description}</Keep>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="necesar-titlu" className="bg-grey-100">
        <div className="container-site grid gap-8 section-y lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 id="necesar-titlu" className="display-2">
              Ce avem nevoie de la tine
            </h2>
            <p className="mt-4 max-w-[46ch] text-lg text-grey-700">
              Dacă îți lipsește ceva din listă, începem oricum și rezolvăm pe parcurs.
            </p>
          </div>
          <CheckList items={needed} />
        </div>
      </section>

      <section aria-labelledby="pachete-titlu" className="container-site section-y">
        <h2 id="pachete-titlu" className="display-2">
          Pachete
        </h2>
        <p className="mt-4 mb-8 max-w-[60ch] text-lg lg:mb-12">
          Prețul depinde de numărul de pagini și de cât material ai deja. Îl primești în scris și nu
          se schimbă pe parcurs, dacă nu ceri lucruri noi.
        </p>
        <PriceTable packages={pricing.websitePackages} />
      </section>

      <Steps
        tone="soft"
        heading="De la discuție la site publicat"
        intro={
          pricing.websiteDuration
            ? `Durata obișnuită: ${pricing.websiteDuration}.`
            : "Termenul îl trecem în ofertă, după ce știm câte pagini sunt și ce materiale ai."
        }
        steps={[
          {
            title: "Stabilim conținutul",
            text: "Ce pagini ai nevoie și ce trebuie să afle clientul tău.",
          },
          {
            title: "Vezi prima variantă",
            text: "Un site care funcționează, pe telefonul tău, nu o poză.",
          },
          { title: "Corectăm", text: "Ajustăm textele, pozele și ordinea după observațiile tale." },
          {
            title: "Publicăm",
            text: "Legăm domeniul, emailul și profilul Google, apoi îți arătăm cum le folosești.",
          },
        ]}
      />

      <section aria-labelledby="proprietate-titlu" className="on-ink bg-brand text-paper">
        <div className="container-site grid gap-6 section-y lg:grid-cols-[5fr_4fr] lg:items-end lg:gap-14">
          <h2 id="proprietate-titlu" className="display-1">
            <Keep>Site-ul este al tău, nu închiriat</Keep>
          </h2>
          <p className="max-w-[48ch] text-lg">
            După plata integrală, domeniul, conținutul și codul aparțin firmei tale. Dacă vrei să
            lucrezi cu altcineva, îți predăm fișierele și accesul.
          </p>
        </div>
      </section>

      <Faq items={websiteFaq} related={["seo", "software", "gestiune"]} />
      <RelatedGuides service="site" />
      <ContactSection
        page="site"
        heading="Cere o ofertă pentru site"
        intro={
          <p>
            Spune-ne cu ce se ocupă firma ta. Dacă ai deja un site, pune adresa lui în mesaj sau{" "}
            <Link
              href={pages["verificare-site"].path}
              className="font-bold underline underline-offset-4"
            >
              verifică-l gratuit
            </Link>
            .
          </p>
        }
        messageLabel="Cu ce se ocupă firma ta?"
        messageHint="De exemplu: magazin de electronice în Galați, două puncte de lucru, fără site."
      />
    </SitePage>
  );
}
