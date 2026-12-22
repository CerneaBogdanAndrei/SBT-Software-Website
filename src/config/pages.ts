import type { ServiceId, Audience } from "./services";

export type PageId =
  | "home"
  | "site"
  | "software"
  | "seo"
  | "service"
  | "despre"
  | "contact"
  | "confidentialitate"
  | "cookies"
  | "termeni"
  | "termeni-service"
  | "gestiune"
  | "montaj"
  | "oferta"
  | "preturi"
  | "proiecte"
  | "ghiduri"
  | "verificare-site";

export type PageConfig = {
  path: string;
  name: string;
  title: string;
  description: string;
  ogTitle: string;
  updatedAt: string;
  audience: Audience;
  service: ServiceId | null;
  parent: PageId | null;
};

export const pages: Record<PageId, PageConfig> = {
  home: {
    path: "/",
    name: "Acasă",
    title: "Site-uri, aplicații și service IT în Galați și Brăila",
    description:
      "Facem site-uri și aplicații pentru firme și reparăm calculatoare în Galați și Brăila. Vorbești direct cu cei care fac treaba și primești prețul înainte să începem.",
    ogTitle: "Site-uri, aplicații și service IT pentru firme din Galați și Brăila",
    updatedAt: "2026-12-22",
    audience: "business",
    service: null,
    parent: null,
  },
  site: {
    path: "/creare-site-galati",
    name: "Site-uri pentru firme",
    title: "Creare site pentru firme din Galați și Brăila",
    description:
      "Site pentru firma ta: pagini, domeniu, email, găzduire și profil Google. Preț fix înainte de start, iar site-ul rămâne al tău după plata integrală.",
    ogTitle: "Clienții te caută pe internet. Fă-i să te găsească.",
    updatedAt: "2026-12-22",
    audience: "business",
    service: "site",
    parent: "home",
  },
  software: {
    path: "/software-la-comanda",
    name: "Software la comandă",
    title: "Software la comandă pentru firme",
    description:
      "Aplicații web, programe interne, integrări și automatizări pentru firme care au depășit fișierele Excel. Livrare pe etape, cod sursă predat la final.",
    ogTitle: "Când fișierul Excel nu mai face față",
    updatedAt: "2026-12-22",
    audience: "business",
    service: "software",
    parent: "home",
  },
  seo: {
    path: "/seo",
    name: "SEO, AEO și GEO",
    title: "SEO, AEO și GEO pentru firme: audit și implementare",
    description:
      "Ce înseamnă SEO, AEO și GEO, ce primești la audit, ce măsurăm și ce nu poate garanta nimeni. Audit, implementare la preț fix și lucru lunar.",
    ogTitle: "Să fii găsit în Google și în răspunsurile AI",
    updatedAt: "2026-12-22",
    audience: "business",
    service: "seo",
    parent: "home",
  },
  service: {
    path: "/service-calculatoare-galati",
    name: "Service calculatoare",
    title: "Service calculatoare și laptopuri în Galați",
    description:
      "Laptop care nu pornește, merge greu sau se încălzește? Diagnosticăm, îți spunem prețul și reparăm doar după ce ești de acord. Galați și Brăila.",
    ogTitle: "Service calculatoare și laptopuri în Galați",
    updatedAt: "2026-12-22",
    audience: "consumer",
    service: "service",
    parent: "home",
  },
  despre: {
    path: "/despre",
    name: "Despre noi",
    title: "Despre noi: trei parteneri din Galați",
    description:
      "Suntem trei parteneri cu părți egale, din Galați. Află cine îți răspunde, cum luăm deciziile legate de proiectul tău și unde lucrăm.",
    ogTitle: "Trei parteneri din Galați. Vorbești direct cu noi.",
    updatedAt: "2026-12-22",
    audience: "business",
    service: null,
    parent: "home",
  },
  contact: {
    path: "/contact",
    name: "Contact",
    title: "Contact și cerere de ofertă",
    description:
      "Scrie-ne ce ai nevoie: site, aplicație, SEO sau service pentru calculator. Lucrăm la sediul tău în Galați și Brăila și la distanță în toată România.",
    ogTitle: "Spune-ne ce ai nevoie",
    updatedAt: "2026-12-22",
    audience: "general",
    service: null,
    parent: "home",
  },
  confidentialitate: {
    path: "/confidentialitate",
    name: "Politica de confidențialitate",
    title: "Politica de confidențialitate",
    description:
      "Ce date colectează formularul de pe site, de ce, cât timp le păstrăm, cine le vede și cum ceri ștergerea lor.",
    ogTitle: "Politica de confidențialitate",
    updatedAt: "2026-12-22",
    audience: "general",
    service: null,
    parent: "home",
  },
  cookies: {
    path: "/cookies",
    name: "Politica de cookie-uri",
    title: "Politica de cookie-uri",
    description:
      "Site-ul nu folosește cookie-uri de publicitate sau de urmărire. Vezi exact ce se încarcă în browserul tău și când.",
    ogTitle: "Politica de cookie-uri",
    updatedAt: "2026-12-22",
    audience: "general",
    service: null,
    parent: "home",
  },
  termeni: {
    path: "/termeni",
    name: "Termeni și condiții",
    title: "Termeni și condiții de utilizare",
    description:
      "Regulile de folosire a site-ului, cum se încheie un contract cu noi și unde te adresezi dacă ai o reclamație.",
    ogTitle: "Termeni și condiții",
    updatedAt: "2026-12-22",
    audience: "general",
    service: null,
    parent: "home",
  },
  "termeni-service": {
    path: "/termeni-service",
    name: "Condiții de service",
    title: "Condiții de service pentru calculatoare",
    description:
      "Cum decurg diagnosticarea, acceptarea prețului, garanția reparației, protecția datelor tale și ridicarea echipamentului.",
    ogTitle: "Condiții de service",
    updatedAt: "2026-12-22",
    audience: "consumer",
    service: "service",
    parent: "service",
  },
  gestiune: {
    path: "/program-gestiune",
    name: "Program de gestiune",
    title: "Program de gestiune pentru magazine: stocuri și vânzări",
    description:
      "Aplicația noastră de gestiune pentru magazine ține stocurile și vânzările într-un singur loc. Se lansează acum: cere o demonstrație.",
    ogTitle: "Stocurile și vânzările magazinului, într-un singur loc",
    updatedAt: "2026-12-22",
    audience: "business",
    service: "gestiune",
    parent: "home",
  },
  montaj: {
    path: "/montaj-calculatoare",
    name: "Montaj calculatoare",
    title: "Montaj calculatoare din piesele tale sau la configurație",
    description:
      "Montăm calculatorul din piesele tale sau îți propunem o configurație pentru bugetul tău. Verificăm compatibilitatea înainte să cumperi.",
    ogTitle: "Calculator montat din piesele tale sau din lista noastră",
    updatedAt: "2026-12-22",
    audience: "consumer",
    service: "montaj",
    parent: "home",
  },
  oferta: {
    path: "/cere-oferta",
    name: "Cere ofertă",
    title: "Cere ofertă: alege produsele și serviciile",
    description:
      "Alege site, program de gestiune, aplicație la comandă, SEO sau service pentru calculator și trimite cererea. Primești oferta în scris, fără obligații.",
    ogTitle: "Alege ce ai nevoie și cere oferta",
    updatedAt: "2026-12-22",
    audience: "general",
    service: null,
    parent: "home",
  },
  preturi: {
    path: "/preturi",
    name: "Prețuri",
    title: "Prețuri pentru site-uri, software, SEO și service",
    description:
      "Cum calculăm prețul pentru fiecare serviciu, ce intră în el și ce îl schimbă. Primești suma în scris înainte să începem.",
    ogTitle: "Prețul îl afli înainte să începem",
    updatedAt: "2026-12-22",
    audience: "business",
    service: null,
    parent: "home",
  },
  proiecte: {
    path: "/proiecte",
    name: "Proiecte",
    title: "Proiecte livrate",
    description:
      "Proiecte la care am lucrat: problema clientului, ce am construit și rezultatul, cu capturi de ecran reale.",
    ogTitle: "Proiecte livrate",
    updatedAt: "2026-12-22",
    audience: "business",
    service: null,
    parent: "home",
  },
  ghiduri: {
    path: "/ghiduri",
    name: "Ghiduri",
    title: "Ghiduri despre site-uri, gestiune și calculatoare",
    description:
      "Răspunsuri practice: cât costă un site, ce trebuie să aibă un program de gestiune, ce verifici când laptopul nu pornește.",
    ogTitle: "Ghiduri practice, fără termeni complicați",
    updatedAt: "2026-12-22",
    audience: "business",
    service: null,
    parent: "home",
  },
  "verificare-site": {
    path: "/verificare-site",
    name: "Verificare gratuită a site-ului",
    title: "Verificare gratuită a site-ului",
    description:
      "Introdu adresa site-ului și vezi imediat ce merge și ce nu: HTTPS, titlu, descriere, mobil, indexare și timp de răspuns. Nu îți cerem date de contact.",
    ogTitle: "Verifică-ți site-ul gratuit",
    updatedAt: "2026-12-22",
    audience: "business",
    service: "seo",
    parent: "seo",
  },
};

const unpublishedPages: ReadonlySet<PageId> = new Set([]);

export function isPublished(id: PageId): boolean {
  return !unpublishedPages.has(id);
}
