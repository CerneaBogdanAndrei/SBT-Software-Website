import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { RelatedGuides } from "@/components/sections/related-guides";
import { PageHero } from "@/components/sections/page-hero";
import { Steps } from "@/components/sections/steps";
import { ButtonLink } from "@/components/ui/button";
import { pages } from "@/config/pages";
import { formatMoney, pricing } from "@/config/pricing";
import { seoFaq } from "@/content/seo-faq";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { serviceSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("seo");

const terms = [
  {
    term: "SEO",
    meaning: "Apari în lista de rezultate Google și Bing",
    example: "Cineva caută „tâmplărie Galați” și îți vede site-ul",
    work: "Pagini clare, site rapid, structură corectă, profil Google",
  },
  {
    term: "AEO",
    meaning: "Răspunsul tău apare direct în pagina de căutare",
    example: "Cineva întreabă „cât durează montajul unei uși” și citește răspunsul tău",
    work: "Întrebări reale, cu răspunsul în primele propoziții",
  },
  {
    term: "GEO",
    meaning: "Un asistent AI te citează când răspunde",
    example: "Cineva cere în ChatGPT o recomandare de firmă din zonă",
    work: "Date verificabile, consecvente, pe site și în alte surse",
  },
];

const deliverables = [
  "Lista paginilor pe care Google le vede și a celor pe care nu le vede",
  "Erorile tehnice, ordonate după cât de mult contează",
  "Ce caută clienții tăi și ce pagini lipsesc",
  "Starea profilului Google Business",
  "Cum apari în răspunsurile asistenților AI, cu întrebările testate",
  "Un plan cu pași, pe care îl poți da și altei echipe",
];

export default function SeoPage() {
  return (
    <SitePage page="seo" schemas={[serviceSchema("seo", { type: "Optimizare pentru căutare" })]}>
      <PageHero
        title="Să fii găsit în Google și în răspunsurile AI"
        lead={
          <p>
            Clienții caută în Google, citesc răspunsul afișat direct sau întreabă un asistent AI. Le
            tratăm împreună, pentru că pornesc de la același lucru: un site clar și corect.
          </p>
        }
        actions={
          <>
            <ButtonLink href={quoteHref("seo")}>Cere un audit</ButtonLink>
            <ButtonLink href={pages["verificare-site"].path} tone="outline">
              Verifică gratuit site-ul
            </ButtonLink>
          </>
        }
      />

      <section aria-labelledby="termeni-titlu" className="container-site section-y">
        <h2 id="termeni-titlu" className="display-2">
          SEO, AEO, GEO: ce înseamnă fiecare
        </h2>
        <table className="mt-8 block w-full border-2 border-ink text-left md:table md:border-collapse lg:mt-12">
          <thead className="sr-only md:not-sr-only md:table-header-group">
            <tr className="md:bg-ink md:text-paper">
              <th scope="col" className="p-4">
                Termen
              </th>
              <th scope="col" className="p-4">
                Ce înseamnă
              </th>
              <th scope="col" className="p-4">
                Exemplu
              </th>
              <th scope="col" className="p-4">
                Ce facem
              </th>
            </tr>
          </thead>
          <tbody className="block md:table-row-group">
            {terms.map((row) => (
              <tr
                key={row.term}
                className="block border-t-2 border-ink p-5 first:border-t-0 md:table-row md:p-0"
              >
                <th
                  scope="row"
                  className="block pb-2 display-2 md:table-cell md:bg-accent md:p-4 md:align-top"
                >
                  {row.term}
                </th>
                <td className="block py-1 font-bold md:table-cell md:p-4 md:align-top">
                  {row.meaning}
                </td>
                <td className="block py-1 md:table-cell md:p-4 md:align-top">{row.example}</td>
                <td className="block py-1 md:table-cell md:p-4 md:align-top">{row.work}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <Steps
        heading="Un singur pachet, trei pași"
        intro="Te poți opri după oricare dintre ei. Auditul rămâne al tău."
        steps={[
          {
            title: "Audit",
            text: `Se face o singură dată. Afli ce merge, ce nu și ce trebuie făcut întâi.${pricing.seoAudit ? ` De la ${formatMoney(pricing.seoAudit)}.` : ""}`,
          },
          {
            title: "Implementare",
            text: "La preț fix, după lista din audit: corecturi tehnice, pagini, texte, date structurate.",
          },
          {
            title: "Lucru lunar",
            text: `Conținut nou, corecturi și un raport pe care îl înțelegi.${pricing.seoMonthly ? ` De la ${formatMoney(pricing.seoMonthly)} pe lună.` : ""}`,
          },
        ]}
      />

      <section aria-labelledby="audit-titlu" className="container-site section-y">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-14">
          <h2 id="audit-titlu" className="display-2">
            Ce primești la audit
          </h2>
          <ol className="border-t-2 border-ink">
            {deliverables.map((item) => (
              <li key={item} className="border-b border-grey-400 py-4 text-lg">
                {item}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-label="Ce măsurăm și ce nu garantăm" className="border-t-2 border-ink">
        <div className="grid lg:grid-cols-2">
          <div className="bg-grey-100 px-[clamp(1rem,4vw,2.5rem)] py-14 lg:py-20 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
            <h2 className="display-2">Ce măsurăm</h2>
            <p className="mt-5 max-w-[46ch] text-lg">
              Întâi cererile și apelurile primite de pe site. Apoi vizitele din căutări. Pozițiile
              în Google vin la urmă, pentru că o poziție bună care nu aduce clienți nu te ajută.
            </p>
          </div>
          <div className="on-ink bg-ink px-[clamp(1rem,4vw,2.5rem)] py-14 text-paper lg:py-20 lg:pr-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pl-14">
            <h2 className="display-2 text-accent">Ce nu poate garanta nimeni</h2>
            <p className="mt-5 max-w-[46ch] text-lg">
              O anumită poziție în Google sau apariția într-un răspuns AI. Google, Microsoft și
              OpenAI decid ce afișează și schimbă regulile fără să anunțe. Noi îți spunem ce am
              făcut și ce s-a schimbat în cifre.
            </p>
          </div>
        </div>
      </section>

      <Faq items={seoFaq} related={["site", "verificare-site", "ghiduri"]} />
      <RelatedGuides service="seo" />
      <ContactSection
        page="seo"
        heading="Cere un audit"
        intro={
          <p>
            Trimite-ne adresa site-ului și spune-ne ce clienți vrei să atragi. Dacă nu ai site,
            începe cu{" "}
            <Link href={pages.site.path} className="font-bold underline underline-offset-4">
              un site pentru firmă
            </Link>
            .
          </p>
        }
        messageLabel="Adresa site-ului și ce vrei să obții"
        messageHint="De exemplu: firma-mea.ro, vreau mai multe cereri pentru reparații."
      />
    </SitePage>
  );
}
