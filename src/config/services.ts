export type Audience = "business" | "consumer" | "general";

export const serviceIds = [
  "site",
  "software",
  "gestiune",
  "seo",
  "service",
  "montaj",
  "pachet",
  "altceva",
] as const;

export type ServiceId = (typeof serviceIds)[number];

export const services: Record<ServiceId, { label: string; audience: Audience }> = {
  site: { label: "Site pentru firmă", audience: "business" },
  software: { label: "Aplicație la comandă", audience: "business" },
  gestiune: { label: "Program de gestiune", audience: "business" },
  seo: { label: "SEO și vizibilitate în căutări", audience: "business" },
  service: { label: "Service calculatoare", audience: "consumer" },
  montaj: { label: "Montaj calculator", audience: "consumer" },
  pachet: { label: "Mai multe servicii", audience: "general" },
  altceva: { label: "Altceva", audience: "general" },
};

export function isServiceId(value: string): value is ServiceId {
  return (serviceIds as readonly string[]).includes(value);
}
