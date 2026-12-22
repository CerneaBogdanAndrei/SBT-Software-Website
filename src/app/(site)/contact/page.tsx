import { SitePage } from "@/components/layout/site-page";
import { ContactSection } from "@/components/sections/contact-section";
import { Nameplate, type NameplateRow } from "@/components/sections/nameplate";
import { PageHero } from "@/components/sections/page-hero";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { pageMetadata } from "@/lib/seo/metadata";
import { localBusinessSchema } from "@/lib/seo/structured-data";

export const metadata = pageMetadata("contact");

function locationRows(): NameplateRow[] {
  const rows: NameplateRow[] = [
    { label: "La sediu", value: company.onSiteAreas.join(" și ") },
    { label: "La distanță", value: `Toată ${company.remoteArea}` },
  ];
  if (company.visitAddress) {
    rows.push({
      label: "Adresă",
      value: (
        <>
          {company.visitAddress.street}, {company.visitAddress.locality}
          <br />
          <a
            href={company.visitAddress.mapUrl}
            rel="noopener"
            className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
          >
            Deschide harta
          </a>
        </>
      ),
    });
  }
  if (company.acceptsVisits === false) {
    rows.push({
      label: "Vizite",
      value: "Nu avem un punct de lucru cu publicul. Venim noi la tine.",
    });
  }
  return rows;
}

const hasDirectContact = brand.phone !== null;

export default function ContactPage() {
  return (
    <SitePage page="contact" schemas={[localBusinessSchema()]}>
      <PageHero
        tone="paper"
        title="Spune-ne ce ai nevoie"
        lead={
          <p>
            {hasDirectContact
              ? "Pentru un calculator stricat, cel mai repede e la telefon. "
              : null}
            Scrie câteva rânduri în formular, fie că vrei un site, o aplicație sau o reparație.
          </p>
        }
        aside={<Nameplate label="Unde lucrăm" rows={locationRows()} />}
      />
      <ContactSection
        page="contact"
        heading="Scrie-ne"
        intro={<p>Citim fiecare mesaj și te sunăm la numărul pe care îl lași.</p>}
      />
    </SitePage>
  );
}
