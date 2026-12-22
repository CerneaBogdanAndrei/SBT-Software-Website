import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection, OpeningHours } from "@/components/sections/contact-section";
import { Nameplate } from "@/components/sections/nameplate";
import { RelatedGuides } from "@/components/sections/related-guides";
import { Steps } from "@/components/sections/steps";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/contact-buttons";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { pages } from "@/config/pages";
import { formatMoney, pricing } from "@/config/pricing";
import { symptoms } from "@/content/symptoms";
import { formatPhone, telHref } from "@/lib/contact-links";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { localBusinessSchema, serviceSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("service");

function handoverText(): string {
  if (company.acceptsVisits === true) return "Aduci calculatorul la noi sau stabilim o vizită";
  if (company.acceptsVisits === false) return "Venim noi după calculator și ți-l aducem înapoi";
  return "Stabilim la telefon cum ajunge calculatorul la noi";
}

export default function ComputerServicePage() {
  return (
    <SitePage
      page="service"
      breadcrumbTone="ink"
      schemas={[
        localBusinessSchema(),
        serviceSchema("service", { type: "Reparații calculatoare", areas: company.onSiteAreas }),
      ]}
    >
      <section className="on-ink bg-ink text-paper">
        <div className="container-site grid gap-8 pt-6 pb-10 lg:grid-cols-[7fr_5fr] lg:items-end lg:gap-14 lg:pt-12 lg:pb-16">
          <div>
            <h1 className="max-w-[14ch] display-1">Service calculatoare și laptopuri în Galați</h1>
            <p className="mt-6 max-w-[48ch] text-lg text-grey-200 sm:text-xl">
              Spune-ne ce face calculatorul. Îl verificăm, îți spunem cât costă și reparăm doar după
              ce ești de acord.
            </p>
          </div>
          <div className="space-y-4">
            {brand.phone ? (
              <a
                href={telHref(brand.phone)}
                data-event="call_click"
                data-page="service"
                data-service="service"
                className="block bg-accent px-5 py-5 text-ink transition-colors duration-150 hover:bg-accent-deep"
              >
                <span className="block font-bold">Sună acum</span>
                <span className="block text-[clamp(1.9rem,8.4vw,3rem)] leading-tight font-black whitespace-nowrap [font-stretch:112%] tabular-nums">
                  {formatPhone(brand.phone)}
                </span>
              </a>
            ) : (
              <ButtonLink href={quoteHref("service")} tone="accent" className="w-full text-lg">
                Descrie problema
              </ButtonLink>
            )}
            <WhatsAppButton
              page="service"
              service="service"
              tone="outline-light"
              className="w-full"
            />
            <OpeningHours />
          </div>
        </div>
      </section>

      <section aria-labelledby="simptome-titlu" className="container-site section-y">
        <div className="grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-14">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <h2 id="simptome-titlu" className="display-2">
              Ce face calculatorul?
            </h2>
            <p className="mt-4 text-grey-700">
              Alege simptomul și vezi cauzele probabile și ce faci mai departe.
            </p>
          </div>
          <Accordion items={symptoms} group="simptome" />
        </div>
      </section>

      <section aria-labelledby="cost-titlu" className="border-y-2 border-ink bg-accent">
        <div className="container-site grid gap-8 section-y lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 id="cost-titlu" className="display-2">
              Cât costă și cât durează
            </h2>
            <p className="mt-4 max-w-[46ch] text-lg">
              Prețul reparației depinde de ce găsim la diagnosticare. Îl afli înainte să ne apucăm
              de lucru, iar dacă nu îți convine, nu reparăm.
            </p>
          </div>
          <Nameplate
            label="Diagnosticare și termen"
            rows={[
              {
                label: "Diagnostic",
                value: pricing.diagnosis.price
                  ? formatMoney(pricing.diagnosis.price)
                  : "Îți spunem costul înainte să ne lași echipamentul",
              },
              {
                label: "Termen",
                value: pricing.diagnosis.turnaround ?? "Îl stabilim la preluare",
              },
              {
                label: "Garanție",
                value: pricing.repairWarranty ?? "Trecută pe fișa de service",
              },
              { label: "Predare", value: handoverText() },
            ]}
          />
        </div>
      </section>

      <Steps
        tone="paper"
        heading="Ce se întâmplă după ce ne contactezi"
        steps={[
          {
            title: "Contact",
            text: "Ne descrii problema și stabilim cum ajunge echipamentul la noi.",
          },
          { title: "Diagnostic", text: "Aflăm cauza, nu doar simptomul." },
          {
            title: "Confirmi prețul",
            text: "Primești suma și opțiunile. Fără acordul tău nu reparăm.",
          },
          { title: "Reparație", text: "Înlocuim sau reparăm, apoi testăm." },
          { title: "Ridicare", text: "Primești echipamentul, explicațiile și garanția." },
        ]}
      />

      <section aria-label="Datele tale și garanția" className="on-ink bg-ink text-paper">
        <div className="container-site grid gap-10 section-y lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="display-2 text-accent">Fișierele tale</h2>
            <p className="mt-4 max-w-[50ch] text-lg">
              Nu deschidem documentele și pozele tale decât dacă reparația cere asta și ești de
              acord. Dacă trebuie să ștergem discul, te întrebăm înainte.
            </p>
            <p className="mt-4 max-w-[50ch] text-lg">
              Când calculatorul încă pornește, fă o copie a fișierelor importante înainte să ni-l
              dai. Orice reparație are un risc pentru date.
            </p>
          </div>
          <div>
            <h2 className="display-2 text-accent">Garanție și ridicare</h2>
            <p className="mt-4 max-w-[50ch] text-lg">
              Garanția acoperă lucrarea făcută și piesele montate de noi. Pentru echipamentele
              neridicate există un termen și o procedură de anunțare.
            </p>
            <Link
              href={pages["termeni-service"].path}
              className="mt-4 inline-flex min-h-11 items-center text-lg font-bold underline underline-offset-4"
            >
              Citește condițiile de service
            </Link>
            <p className="mt-4 max-w-[50ch] text-lg">
              Vrei un calculator nou?{" "}
              <Link href={pages.montaj.path} className="font-bold underline underline-offset-4">
                Îl montăm din piesele tale
              </Link>{" "}
              sau după o configurație propusă de noi.
            </p>
          </div>
        </div>
      </section>

      <RelatedGuides service="service" />
      <ContactSection
        page="service"
        heading="Descrie problema"
        intro={
          <p>
            Scrie modelul, dacă îl știi, și ce s-a întâmplat înainte să apară problema. Te sunăm
            noi.
          </p>
        }
        messageLabel="Ce face calculatorul?"
        messageHint="De exemplu: laptop Lenovo, s-a oprit singur și nu mai pornește."
        submitLabel="Trimite"
      />
    </SitePage>
  );
}
