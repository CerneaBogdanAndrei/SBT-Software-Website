import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { PageHero } from "@/components/sections/page-hero";
import { Steps } from "@/components/sections/steps";
import { ButtonLink } from "@/components/ui/button";
import { CallButton } from "@/components/ui/contact-buttons";
import { pages } from "@/config/pages";
import { softwareFaq } from "@/content/software-faq";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { serviceSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("software");

const problems = [
  {
    problem: "Fișierul Excel are zeci de foi și doar un om știe să îl folosească",
    answer: "O aplicație web cu utilizatori, drepturi și istoric al modificărilor.",
  },
  {
    problem: "Aceleași date se introduc de două sau de trei ori",
    answer: "O integrare care trimite datele singură dintr-un program în altul.",
  },
  {
    problem: "Rapoartele se fac manual, la sfârșit de lună",
    answer: "Rapoarte care se calculează din datele deja introduse.",
  },
  {
    problem: "Comenzile vin pe telefon, email și WhatsApp și se pierd",
    answer: "Un singur loc în care ajung toate, cu responsabil și termen.",
  },
];

const outputs = [
  ["Aplicații web", "Le deschizi în browser, de la birou sau de pe telefon."],
  ["Programe interne", "Comenzi, programări, evidențe, aprobări, documente."],
  ["Integrări", "Legături între programele pe care le ai deja."],
  ["Automatizări", "Sarcini repetitive pe care le face calculatorul, nu un angajat."],
] as const;

export default function SoftwarePage() {
  return (
    <SitePage
      page="software"
      schemas={[serviceSchema("software", { type: "Dezvoltare software la comandă" })]}
    >
      <PageHero
        tone="paper"
        title="Când fișierul Excel nu mai face față"
        lead={
          <p>
            Construim aplicații după cum lucrează firma ta. Începem cu partea care îți consumă cel
            mai mult timp și o punem în folosință înainte să trecem mai departe.
          </p>
        }
        actions={
          <>
            <ButtonLink href={quoteHref("software")} tone="accent">
              Cere ofertă
            </ButtonLink>
            <CallButton page="software" service="software" tone="outline" />
          </>
        }
      />

      <section aria-labelledby="probleme-titlu" className="container-site section-y">
        <h2 id="probleme-titlu" className="display-2">
          Recunoști ceva de aici?
        </h2>
        <ul className="mt-8 border-b-2 border-ink lg:mt-12">
          {problems.map((item) => (
            <li
              key={item.problem}
              className="grid gap-3 border-t-2 border-ink lg:grid-cols-2 lg:gap-0"
            >
              <h3 className="pt-6 display-3 lg:py-7 lg:pr-10">{item.problem}</h3>
              <p className="pb-6 text-lg lg:border-l-2 lg:border-ink lg:bg-accent lg:px-8 lg:py-7">
                {item.answer}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="construim-titlu" className="on-ink bg-ink text-paper">
        <div className="container-site grid gap-8 section-y lg:grid-cols-[1fr_2fr] lg:gap-14">
          <h2 id="construim-titlu" className="display-2">
            Ce construim
          </h2>
          <dl className="grid gap-x-10 sm:grid-cols-2">
            {outputs.map(([term, description]) => (
              <div key={term} className="border-t-2 border-accent py-5">
                <dt className="display-3 text-accent">{term}</dt>
                <dd className="mt-2 text-lg text-grey-200">{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Steps
        tone="paper"
        heading="Cum estimăm și cum livrăm"
        intro="Nu dăm un preț pentru tot proiectul după o singură discuție. Îl împărțim în etape pe care le putem calcula."
        steps={[
          {
            title: "Înțelegem procesul",
            text: "Ne arăți cum lucrezi acum: fișiere, hârtii, programe.",
          },
          {
            title: "Scriem etapele",
            text: "Fiecare etapă are o listă de funcții, un preț fix și un termen.",
          },
          {
            title: "Livrăm prima etapă",
            text: "O folosești în activitatea reală și ne spui ce trebuie schimbat.",
          },
          {
            title: "Continui sau te oprești",
            text: "Decizi după fiecare etapă. Ce ai plătit rămâne al tău.",
          },
        ]}
      />

      <section
        aria-label="Cod, întreținere și tehnologii"
        className="border-y-2 border-ink bg-grey-100"
      >
        <div className="container-site grid divide-y-2 divide-ink lg:grid-cols-3 lg:divide-x-2 lg:divide-y-0">
          <div className="py-10 lg:py-16 lg:pr-8">
            <h2 className="display-3">Codul îți aparține</h2>
            <p className="mt-3">
              După plata integrală primești codul sursă, baza de date și instrucțiunile de
              instalare. Altă echipă poate continua de acolo.
            </p>
          </div>
          <div className="py-10 lg:px-8 lg:py-16">
            <h2 className="display-3">Întreținere</h2>
            <p className="mt-3">
              Actualizări de securitate, copii de siguranță și remedierea problemelor, pe baza unui
              abonament lunar pe care îl poți opri.
            </p>
          </div>
          <div className="py-10 lg:py-16 lg:pl-8">
            <h2 className="display-3">Tehnologii</h2>
            <p className="mt-3">
              TypeScript, React, Next.js și PostgreSQL. Sunt răspândite, deci nu depinzi de noi ca
              să găsești pe cineva care le cunoaște.
            </p>
          </div>
        </div>
      </section>

      <Faq items={softwareFaq} related={["gestiune", "site", "preturi"]} />
      <ContactSection
        page="software"
        heading="Descrie-ne problema"
        intro={
          <p>
            Nu ai nevoie de un caiet de sarcini. Dacă ai un magazin și cauți evidența stocurilor,
            vezi întâi{" "}
            <Link href={pages.gestiune.path} className="font-bold underline underline-offset-4">
              programul nostru de gestiune
            </Link>
            .
          </p>
        }
        messageLabel="Ce faci acum manual?"
        messageHint="De exemplu: primim comenzi pe WhatsApp și le copiem într-un Excel."
      />
    </SitePage>
  );
}
