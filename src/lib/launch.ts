import type { Brand } from "@/config/brand";
import type { Company } from "@/config/company";
import type { LegalDocument } from "@/lib/content/collections";

export function findLaunchBlockers(
  brand: Brand,
  company: Company,
  legalDocuments: LegalDocument[],
  fixtures: boolean,
): string[] {
  const required: [string, unknown][] = [
    ["Domeniul (brand.domain)", brand.domain],
    ["Emailul public (brand.email)", brand.email],
    ["Telefonul (brand.phone)", brand.phone],
    ["Numărul de WhatsApp (brand.whatsapp)", brand.whatsapp],
    ["Denumirea legală (company.legalName)", company.legalName],
    ["CUI (company.cui)", company.cui],
    [
      "Numărul de la registrul comerțului (company.tradeRegisterNumber)",
      company.tradeRegisterNumber,
    ],
    ["Sediul social (company.registeredOffice)", company.registeredOffice],
    ["Programul (company.openingHours)", company.openingHours],
    ["Dacă primiți clienți la o adresă (company.acceptsVisits)", company.acceptsVisits],
  ];
  const blockers = required.filter(([, value]) => value === null).map(([label]) => label);
  if (company.acceptsVisits === true && !company.visitAddress) {
    blockers.push("Adresa pentru vizite (company.visitAddress)");
  }
  if (!company.leadRetentionMonths.confirmedByOwner) {
    blockers.push(
      `Confirmarea perioadei de păstrare a cererilor, propunere ${company.leadRetentionMonths.proposed} luni (company.leadRetentionMonths)`,
    );
  }
  for (const document of legalDocuments) {
    if (document.legalReview !== "aprobat") {
      blockers.push(`Verificarea juridică pentru src/content/legal/${document.slug}.mdx`);
    }
  }
  if (fixtures) blockers.push("SITE_FIXTURES trebuie oprit");
  return blockers;
}
