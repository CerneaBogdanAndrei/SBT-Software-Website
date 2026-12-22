import Link from "next/link";
import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Faq } from "@/components/sections/faq";
import { RelatedGuides } from "@/components/sections/related-guides";
import { PageHero } from "@/components/sections/page-hero";
import { Steps } from "@/components/sections/steps";
import { ScreenshotList } from "@/components/sections/store-app-proof";
import { ButtonLink } from "@/components/ui/button";
import { CallButton } from "@/components/ui/contact-buttons";
import { pages } from "@/config/pages";
import { storeAppScreenshots } from "@/config/store-app";
import { storeAppFaq } from "@/content/store-app-faq";
import { SalesWindow } from "@/components/demo/sales-window";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { serviceSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("gestiune");

export default function StoreAppPage() {
  return (
    <SitePage
      page="gestiune"
      schemas={[serviceSchema("gestiune", { type: "Program de gestiune" })]}
    >
      <PageHero
        visual={<SalesWindow />}
        title="Stocurile și vânzările magazinului, într-un singur loc"
        lead={
          <p>
            Am construit un program de gestiune pentru magazine și îl lansăm acum. Ți-l arătăm pe
            exemple din magazinul tău și ne spui dacă ți se potrivește.
          </p>
        }
        actions={
          <>
            <ButtonLink href={quoteHref("gestiune")}>Cere o demonstrație</ButtonLink>
            <CallButton page="gestiune" service="gestiune" tone="outline" />
          </>
        }
      />

      <section aria-label="Ce ține programul">
        <div className="container-site grid divide-y divide-grey-400 lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <div className="py-12 lg:py-20 lg:pr-14">
            <h2 className="display-2">Stocuri</h2>
            <p className="mt-4 max-w-[46ch] text-lg">
              Ce produse ai și câte au rămas. Nu mai numeri raftul ca să răspunzi unui client și nu
              mai comanzi din memorie.
            </p>
          </div>
          <div className="py-12 lg:py-20 lg:pl-14">
            <h2 className="display-2">Vânzări</h2>
            <p className="mt-4 max-w-[46ch] text-lg">
              Ce s-a vândut și când. Vezi ce merge și ce stă pe raft, fără să aduni bonuri la
              sfârșitul zilei.
            </p>
          </div>
        </div>
      </section>

      {storeAppScreenshots.length > 0 ? (
        <section aria-labelledby="capturi-titlu" className="container-site section-y">
          <h2 id="capturi-titlu" className="display-2">
            Cum arată
          </h2>
          <ScreenshotList />
        </section>
      ) : null}

      <Steps
        heading="Cum decurge demonstrația"
        intro="Este gratuită și nu te obligă la nimic."
        steps={[
          { title: "Ne spui cum lucrezi", text: "Ce vinzi, câte produse ai și ce folosești acum." },
          {
            title: "Vezi programul",
            text: "La magazinul tău sau la distanță, pe produse ca ale tale.",
          },
          {
            title: "Afli ce lipsește",
            text: "Îți spunem deschis ce face programul acum și ce nu face încă.",
          },
          {
            title: "Decizi",
            text: "Dacă ți se potrivește, primești în scris costul și pașii de pornire.",
          },
        ]}
      />

      <Faq items={storeAppFaq} related={["software", "ghiduri", "preturi"]} />
      <RelatedGuides service="gestiune" />
      <ContactSection
        page="gestiune"
        heading="Cere o demonstrație"
        intro={
          <p>
            Dacă ai nevoie de ceva făcut special pentru firma ta, vezi{" "}
            <Link href={pages.software.path} className="font-bold underline underline-offset-4">
              aplicațiile la comandă
            </Link>
            .
          </p>
        }
        messageLabel="Ce fel de magazin ai?"
        messageHint="De exemplu: electronice, cam 2000 de produse, acum folosim Excel."
        submitLabel="Cere demonstrația"
      />
    </SitePage>
  );
}
