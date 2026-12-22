import { fixturesEnabled } from "./fixtures";

export type Money = { amount: number; currency: "RON" | "EUR"; vatIncluded: boolean };

export type PricePackage = {
  id: string;
  name: string;
  offerItem: string;
  suitedFor: string;
  includes: string[];
  startingPrice: Money | null;
  billing: "o singură dată" | "pe lună";
};

export type Pricing = {
  startingPrices: Record<"software" | "seo" | "service" | "website", Money | null>;
  websitePackages: PricePackage[];
  websiteDuration: string | null;
  diagnosis: { price: Money | null; turnaround: string | null };
  repairWarranty: string | null;
  uncollectedAfterDays: number | null;
  seoAudit: Money | null;
  seoMonthly: Money | null;
  assembly: Money | null;
};

const ownerPricing: Pricing = {
  startingPrices: { software: null, seo: null, service: null, website: null },
  websitePackages: [
    {
      id: "prezentare",
      name: "Site de prezentare",
      offerItem: "site-prezentare",
      suitedFor: "Firme care vor să fie găsite și sunate",
      includes: ["Până la 5 pagini", "Formular, telefon și hartă", "Profil Google al firmei"],
      startingPrice: null,
      billing: "o singură dată",
    },
    {
      id: "servicii",
      name: "Site cu pagini de servicii",
      offerItem: "site-servicii",
      suitedFor: "Firme cu mai multe servicii sau puncte de lucru",
      includes: [
        "Câte o pagină pentru fiecare serviciu",
        "Galerie de lucrări și articole",
        "Tot ce include site-ul de prezentare",
      ],
      startingPrice: null,
      billing: "o singură dată",
    },
    {
      id: "intretinere",
      name: "Întreținere",
      offerItem: "intretinere",
      suitedFor: "Site-uri deja publicate",
      includes: [
        "Copii de siguranță și actualizări",
        "Modificări de texte și poze",
        "Răspuns la probleme",
      ],
      startingPrice: null,
      billing: "pe lună",
    },
  ],
  websiteDuration: null,
  diagnosis: { price: null, turnaround: null },
  repairWarranty: null,
  uncollectedAfterDays: null,
  seoAudit: null,
  seoMonthly: null,
  assembly: null,
};

const testPrice: Money = { amount: 111, currency: "RON", vatIncluded: true };

const fixturePricing: Pricing = {
  startingPrices: { software: testPrice, seo: testPrice, service: testPrice, website: testPrice },
  websitePackages: ownerPricing.websitePackages.map((item) => ({
    ...item,
    startingPrice: testPrice,
  })),
  websiteDuration: "durată de test",
  diagnosis: { price: testPrice, turnaround: "termen de test" },
  repairWarranty: "garanție de test",
  uncollectedAfterDays: 99,
  seoAudit: testPrice,
  seoMonthly: testPrice,
  assembly: testPrice,
};

export const pricing: Pricing = fixturesEnabled ? fixturePricing : ownerPricing;

export const missingPriceLabel = "Cere ofertă";

export function formatMoney(money: Money): string {
  const amount = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 }).format(money.amount);
  const currency = money.currency === "RON" ? "lei" : "euro";
  return `${amount} ${currency}${money.vatIncluded ? "" : " + TVA"}`;
}
