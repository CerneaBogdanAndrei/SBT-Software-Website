import { pricing, type Money } from "./pricing";
import type { ServiceId } from "./services";

export const clientTypes = [
  { id: "magazin", label: "Magazin sau vânzare en gros" },
  { id: "horeca", label: "Restaurant, cafenea sau pensiune" },
  { id: "servicii", label: "Firmă de servicii" },
  { id: "productie", label: "Producție sau construcții" },
  { id: "persoana", label: "Persoană fizică" },
  { id: "alt-tip", label: "Altă activitate" },
] as const;

export type ClientTypeId = (typeof clientTypes)[number]["id"];

export type OfferItem = {
  id: string;
  label: string;
  detail: string;
  service: ServiceId;
  price: Money | null;
  billing: "o singură dată" | "pe lună";
};

const packagePrice = (id: string) =>
  pricing.websitePackages.find((item) => item.id === id)?.startingPrice ?? null;

const once = "o singură dată" as const;
const monthly = "pe lună" as const;

export const offerGroups: readonly { id: string; heading: string; items: readonly OfferItem[] }[] =
  [
    {
      id: "firma",
      heading: "Pentru firmă",
      items: [
        {
          id: "site-prezentare",
          label: "Site de prezentare",
          detail: "Până la 5 pagini, formular, hartă și profil Google",
          service: "site",
          price: packagePrice("prezentare"),
          billing: once,
        },
        {
          id: "site-servicii",
          label: "Site cu pagini de servicii",
          detail: "Câte o pagină pentru fiecare serviciu, galerie și articole",
          service: "site",
          price: packagePrice("servicii"),
          billing: once,
        },
        {
          id: "gestiune",
          label: "Program de gestiune",
          detail: "Stocuri și vânzări într-un singur loc",
          service: "gestiune",
          price: null,
          billing: monthly,
        },
        {
          id: "software",
          label: "Aplicație la comandă",
          detail: "Aplicație web sau program intern făcut după cum lucrezi",
          service: "software",
          price: pricing.startingPrices.software,
          billing: once,
        },
        {
          id: "integrare",
          label: "Integrare sau automatizare",
          detail: "Legături între programele pe care le ai deja",
          service: "software",
          price: null,
          billing: once,
        },
        {
          id: "audit-seo",
          label: "Audit SEO, AEO și GEO",
          detail: "Ce te ține pe loc în Google și în răspunsurile AI",
          service: "seo",
          price: pricing.seoAudit,
          billing: once,
        },
      ],
    },
    {
      id: "calculatoare",
      heading: "Calculatoare",
      items: [
        {
          id: "diagnosticare",
          label: "Diagnosticare și reparație",
          detail: "Aflăm cauza, apoi reparăm numai cu acordul tău",
          service: "service",
          price: pricing.diagnosis.price,
          billing: once,
        },
        {
          id: "curatare",
          label: "Curățare și upgrade",
          detail: "Praf, pastă termică, SSD sau memorie",
          service: "service",
          price: null,
          billing: once,
        },
        {
          id: "date",
          label: "Recuperare de date",
          detail: "Fișiere șterse sau disc care nu se mai vede",
          service: "service",
          price: null,
          billing: once,
        },
        {
          id: "instalare",
          label: "Instalare sistem și programe",
          detail: "Sistem de operare, drivere și programele tale",
          service: "service",
          price: null,
          billing: once,
        },
        {
          id: "montaj",
          label: "Montaj calculator",
          detail: "Din piesele tale sau după o configurație propusă de noi",
          service: "montaj",
          price: pricing.assembly,
          billing: once,
        },
      ],
    },
    {
      id: "continuu",
      heading: "Lucru lunar",
      items: [
        {
          id: "intretinere",
          label: "Întreținere pentru site",
          detail: "Copii de siguranță, actualizări și modificări",
          service: "site",
          price: packagePrice("intretinere"),
          billing: monthly,
        },
        {
          id: "seo-lunar",
          label: "SEO, AEO și GEO lunar",
          detail: "Conținut, corecturi și raport pe înțelesul tău",
          service: "seo",
          price: pricing.seoMonthly,
          billing: monthly,
        },
      ],
    },
  ];

export const offerItems: readonly OfferItem[] = offerGroups.flatMap((group) => group.items);

export const defaultItemFor: Partial<Record<ServiceId, string>> = {
  site: "site-prezentare",
  software: "software",
  gestiune: "gestiune",
  seo: "audit-seo",
  service: "diagnosticare",
  montaj: "montaj",
};
