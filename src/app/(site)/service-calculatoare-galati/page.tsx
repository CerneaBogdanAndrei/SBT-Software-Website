import Link from "next/link";
import { RepairTicket } from "@/components/demo/repair-ticket";
import { SymptomGlyph } from "@/components/demo/symptom-glyph";
import { DemoWindow } from "@/components/demo/window";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection, OpeningHours } from "@/components/sections/contact-section";
import { RelatedGuides } from "@/components/sections/related-guides";
import { Accordion } from "@/components/ui/accordion";
import { ButtonLink } from "@/components/ui/button";
import { WhatsAppButton } from "@/components/ui/contact-buttons";
import { Icon } from "@/components/ui/icon";
import { Keep } from "@/components/ui/keep-hyphens";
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

const facts = [
  {
    label: "Diagnostic",
    value: pricing.diagnosis.price
      ? formatMoney(pricing.diagnosis.price)
      : "Îți spunem costul înainte să ne lași echipamentul",
  },
  { label: "Termen", value: pricing.diagnosis.turnaround ?? "Îl stabilim la preluare" },
  { label: "Garanție", value: pricing.repairWarranty ?? "Trecută pe fișa de service" },
  { label: "Predare", value: handoverText() },
];

const steps = [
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
];

function PriceMessage() {
  return (
    <DemoWindow title="Mesaj despre reparație" label="Exemplu de mesaj cu prețul reparației">
      <div className="space-y-4 p-4 sm:p-6">
        <div className="max-w-[88%] rounded-lg rounded-bl-none bg-mint p-4">
          <p className="font-semibold">Bateria trebuie înlocuită.</p>
          <p className="mt-1">Găsești mai jos prețul piesei și al lucrării. Ce facem?</p>
        </div>
        <div className="ml-auto max-w-[80%] rounded-lg rounded-br-none bg-brand p-4 text-paper">
          Sunt de acord, puteți repara.
        </div>
        <div className="max-w-[88%] rounded-lg rounded-bl-none bg-mint p-4">
          Începem. Te anunțăm când e gata.
        </div>
      </div>
    </DemoWindow>
  );
}

export default function ComputerServicePage() {
  return (
    <SitePage
      page="service"
      breadcrumbTone="accent"
      schemas={[
        localBusinessSchema(),
        serviceSchema("service", { type: "Reparații calculatoare", areas: company.onSiteAreas }),
      ]}
    >
      <section className="bg-accent text-ink">
        <div className="container-site grid gap-x-16 gap-y-10 pt-4 pb-12 lg:grid-cols-[6fr_5fr] lg:items-center lg:pt-8 lg:pb-20">
          <div>
            <h1 className="max-w-[16ch] display-1">Service calculatoare și laptopuri în Galați</h1>
            <p className="mt-4 max-w-[44ch] text-lg">
              Spune-ne ce face calculatorul. Îl verificăm, îți spunem cât costă și reparăm doar după
              ce ești de acord.
            </p>
            <div className="mt-6 grid max-w-md gap-3">
              {brand.phone ? (
                <a
                  href={telHref(brand.phone)}
                  data-event="call_click"
                  data-page="service"
                  data-service="service"
                  className="flex items-center gap-4 rounded-lg bg-brand px-5 py-4 text-paper transition-colors duration-150 hover:bg-brand-deep"
                >
                  <Icon name="phone" className="size-9" />
                  <span>
                    <span className="block font-semibold">Sună acum</span>
                    <span className="block font-display text-[clamp(1.75rem,8vw,2.5rem)] leading-tight font-bold whitespace-nowrap tabular-nums">
                      {formatPhone(brand.phone)}
                    </span>
                  </span>
                </a>
              ) : (
                <ButtonLink href={quoteHref("service")} className="min-h-16 text-xl">
                  Descrie problema
                </ButtonLink>
              )}
              <WhatsAppButton page="service" service="service" />
              <OpeningHours />
            </div>
          </div>
          <div aria-hidden="true" className="laptop">
            <RepairTicket />
          </div>
        </div>
      </section>

      <section aria-labelledby="simptome-titlu" className="container-site section-y">
        <div className="grid gap-x-14 gap-y-4 lg:grid-cols-2 lg:items-end">
          <h2 id="simptome-titlu" className="display-2">
            Ce face calculatorul?
          </h2>
          <p className="max-w-[48ch] text-lg text-grey-700">
            Alege simptomul și vezi cauzele probabile și ce faci mai departe.
          </p>
        </div>
        <div className="mt-8 lg:mt-10">
          <Accordion
            items={symptoms.map((item) => ({ ...item, mark: <SymptomGlyph id={item.id} /> }))}
            group="simptome"
          />
        </div>
      </section>

      <section aria-labelledby="cost-titlu" className="bg-grey-100">
        <div className="container-site grid gap-10 section-y lg:grid-cols-[5fr_6fr] lg:items-center lg:gap-20">
          <div className="order-last lg:order-first">
            <PriceMessage />
          </div>
          <div>
            <h2 id="cost-titlu" className="display-2">
              Cât costă și cât durează
            </h2>
            <p className="mt-4 max-w-[50ch] text-lg">
              Prețul reparației depinde de ce găsim la diagnosticare. Îl afli înainte să ne apucăm
              de lucru, iar dacă nu îți convine, nu reparăm.
            </p>
            <dl className="mt-6">
              {facts.map((fact) => (
                <div
                  key={fact.label}
                  className="grid gap-x-6 border-t border-grey-400 py-3 sm:grid-cols-[8rem_1fr]"
                >
                  <dt className="text-grey-700">{fact.label}</dt>
                  <dd className="font-semibold">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section aria-labelledby="pasi-titlu" className="container-site section-y">
        <h2 id="pasi-titlu" className="max-w-[20ch] display-2">
          Ce se întâmplă după ce ne contactezi
        </h2>
        <ol className="mt-8 grid lg:mt-12 lg:grid-cols-5">
          {steps.map((step) => (
            <li
              key={step.title}
              className="relative border-l-2 border-brand pb-8 pl-7 before:absolute before:top-0.5 before:-left-[0.6875rem] before:size-5 before:rounded-full before:border-2 before:border-brand before:bg-accent last:border-transparent last:pb-0 lg:border-t-2 lg:border-l-0 lg:pt-7 lg:pr-6 lg:pb-0 lg:pl-0 lg:before:-top-[0.6875rem] lg:before:left-0"
            >
              <h3 className="display-3">{step.title}</h3>
              <p className="mt-1 text-grey-700">
                <Keep>{step.text}</Keep>
              </p>
            </li>
          ))}
        </ol>
      </section>

      <section aria-label="Datele tale și garanția" className="on-ink bg-brand text-paper">
        <div className="container-site grid gap-12 section-y lg:grid-cols-[7fr_4fr] lg:gap-20">
          <div>
            <h2 className="display-2">Fișierele tale rămân ale tale</h2>
            <p className="mt-4 max-w-[56ch] text-lg">
              Nu deschidem documentele și pozele tale decât dacă reparația cere asta și ești de
              acord. Dacă trebuie să ștergem discul, te întrebăm înainte.
            </p>
            <p className="mt-4 max-w-[56ch] text-lg">
              <Keep>
                Când calculatorul încă pornește, fă o copie a fișierelor importante înainte să ni-l
                dai. Orice reparație are un risc pentru date.
              </Keep>
            </p>
          </div>
          <div className="lg:border-l lg:border-paper/40 lg:pl-10">
            <h2 className="display-3">Garanție și ridicare</h2>
            <p className="mt-3">
              Garanția acoperă lucrarea făcută și piesele montate de noi. Pentru echipamentele
              neridicate există un termen și o procedură de anunțare.
            </p>
            <Link
              href={pages["termeni-service"].path}
              className="mt-2 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
            >
              Citește condițiile de service
            </Link>
            <p className="mt-4">
              Vrei un calculator nou?{" "}
              <Link href={pages.montaj.path} className="font-semibold underline underline-offset-4">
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
