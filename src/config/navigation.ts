import type { PageId } from "./pages";

export const mainNavigation: ReadonlyArray<{ page: PageId; label: string }> = [
  { page: "site", label: "Site-uri" },
  { page: "software", label: "Software" },
  { page: "seo", label: "SEO" },
  { page: "service", label: "Service calculatoare" },
  { page: "despre", label: "Despre" },
  { page: "contact", label: "Contact" },
];

export const footerNavigation: ReadonlyArray<{ heading: string; pages: PageId[] }> = [
  {
    heading: "Pentru firme",
    pages: ["site", "software", "gestiune", "seo", "verificare-site"],
  },
  { heading: "Calculatoare", pages: ["service", "montaj", "termeni-service"] },
  {
    heading: "Informații",
    pages: ["oferta", "preturi", "proiecte", "ghiduri", "despre", "contact"],
  },
  { heading: "Legal", pages: ["confidentialitate", "cookies", "termeni"] },
];
