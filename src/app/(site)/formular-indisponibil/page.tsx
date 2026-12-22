import type { Metadata } from "next";
import { SitePage } from "@/components/layout/site-page";
import { PageHero } from "@/components/sections/page-hero";
import { ButtonLink } from "@/components/ui/button";
import { CallButton, WhatsAppButton } from "@/components/ui/contact-buttons";
import { pages } from "@/config/pages";

export const metadata: Metadata = {
  title: { absolute: "Formularul are nevoie de JavaScript" },
  robots: { index: false, follow: true },
};

export default function FormUnavailablePage() {
  return (
    <SitePage page="contact">
      <PageHero
        title="Cererea nu a fost trimisă"
        lead={
          <p>
            Formularul are nevoie de JavaScript ca să oprească mesajele automate. Pornește
            JavaScript și încearcă din nou, sau contactează-ne direct.
          </p>
        }
        actions={
          <>
            <CallButton page="contact" />
            <WhatsAppButton page="contact" />
            <ButtonLink href={pages.contact.path} tone="outline">
              Înapoi la contact
            </ButtonLink>
          </>
        }
      />
    </SitePage>
  );
}
