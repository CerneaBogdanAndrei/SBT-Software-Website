import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { PageHero } from "@/components/sections/page-hero";
import { Steps } from "@/components/sections/steps";
import { ButtonLink } from "@/components/ui/button";
import { CallButton, WhatsAppButton } from "@/components/ui/contact-buttons";
import { company } from "@/config/company";
import { pages } from "@/config/pages";
import { formatMoney, pricing } from "@/config/pricing";
import { assemblyFaq } from "@/content/assembly-faq";
import { PartsWindow } from "@/components/demo/parts-window";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { serviceSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("montaj");

const checks = [
  ["Procesor și placă de bază", "Același soclu și o versiune de BIOS care recunoaște procesorul."],
  ["Memorie", "Tipul corect, capacitatea și modulele puse în sloturile potrivite."],
  ["Sursă", "Putere suficientă și conectorii ceruți de placa video."],
  ["Carcasă", "Loc pentru placa video și pentru cooler, plus flux de aer."],
  ["Stocare", "Sloturile M.2 libere și ce porturi se dezactivează când le folosești."],
] as const;

export default function AssemblyPage() {
  return (
    <SitePage
      page="montaj"
      schemas={[
        serviceSchema("montaj", { type: "Montaj calculatoare", areas: company.onSiteAreas }),
      ]}
    >
      <PageHero
        visual={<PartsWindow />}
        title="Calculator montat din piesele tale sau din lista noastră"
        lead={
          <p>
            Trimite-ne lista de piese înainte să cumperi. Verificăm dacă se potrivesc, montăm,
            instalăm sistemul și testăm.
            {pricing.assembly ? ` Montajul pornește de la ${formatMoney(pricing.assembly)}.` : ""}
          </p>
        }
        actions={
          <>
            <ButtonLink href={quoteHref("montaj")}>Trimite lista de piese</ButtonLink>
            <CallButton page="montaj" service="montaj" tone="outline" />
            <WhatsAppButton page="montaj" service="montaj" />
          </>
        }
      />

      <section aria-label="Două variante">
        <div className="grid lg:grid-cols-2">
          <div className="px-[clamp(1rem,4vw,2.5rem)] py-12 lg:py-20 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
            <h2 className="display-2">Ai deja piesele</h2>
            <p className="mt-4 max-w-[46ch] text-lg">
              Le verificăm, le montăm și ordonăm cablurile. Garanția pieselor rămâne la magazinul de
              unde le-ai cumpărat, iar noi răspundem pentru montaj.
            </p>
          </div>
          <div className="on-ink bg-brand px-[clamp(1rem,4vw,2.5rem)] py-12 text-paper lg:py-20 lg:pr-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pl-14">
            <h2 className="display-2">Pornim de la buget</h2>
            <p className="mt-4 max-w-[46ch] text-lg">
              Ne spui la ce îl folosești și cât vrei să cheltui. Primești o listă de piese, cu
              motivul pentru fiecare, și decizi tu ce rămâne.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="verificari-titlu" className="container-site section-y">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
          <h2 id="verificari-titlu" className="display-2">
            Ce verificăm înainte să cumperi
          </h2>
          <dl className="border-t border-grey-400">
            {checks.map(([term, description]) => (
              <div
                key={term}
                className="grid gap-x-6 gap-y-1 border-b border-grey-400 py-4 sm:grid-cols-[14rem_1fr]"
              >
                <dt className="font-bold">{term}</dt>
                <dd>{description}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <Steps
        heading="De la listă la calculator pornit"
        steps={[
          { title: "Lista", text: "O trimiți tu sau o facem noi, după buget." },
          { title: "Verificarea", text: "Compatibilitate, spațiu, alimentare." },
          { title: "Montajul", text: "Asamblare, cabluri, actualizare BIOS." },
          { title: "Testele", text: "Temperaturi, memorie, stabilitate." },
          { title: "Predarea", text: "Primești calculatorul, cutiile și facturile pieselor." },
        ]}
      />

      <Faq items={assemblyFaq} related={["service", "termeni-service"]} />
      <ContactSection
        page="montaj"
        heading="Cere o configurație"
        intro={
          <p>
            Ai un calculator care merge greu? Uneori ajunge{" "}
            <Link href={pages.service.path} className="font-bold underline underline-offset-4">
              un upgrade
            </Link>
            .
          </p>
        }
        messageLabel="La ce îl folosești și ce buget ai?"
        messageHint="Sau lipește lista de piese. De exemplu: editare video, monitor 1440p, am deja placa video."
        submitLabel="Cere configurația"
      />
    </SitePage>
  );
}
