export const checkIds = [
  "https",
  "indexable",
  "viewport",
  "title",
  "description",
  "headings",
  "speed",
  "sitemap",
  "structuredData",
] as const;

export type CheckId = (typeof checkIds)[number];
export type CheckStatus = "pass" | "warn" | "fail";
export type Check = { id: CheckId; status: CheckStatus; value?: number };
export type SiteReport = { host: string; checks: Check[]; priorities: CheckId[] };

const weights: Record<CheckId, number> = {
  indexable: 100,
  https: 90,
  viewport: 80,
  title: 70,
  speed: 60,
  headings: 45,
  description: 40,
  sitemap: 30,
  structuredData: 20,
};

export function choosePriorities(checks: Check[]): CheckId[] {
  const score = (check: Check) => weights[check.id] * (check.status === "fail" ? 1 : 0.5);
  return checks
    .filter((check) => check.status !== "pass")
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3)
    .map((check) => check.id);
}

type CheckText = { label: string } & Record<CheckStatus, string>;

export const checkTexts: Record<CheckId, CheckText> = {
  https: {
    label: "Conexiune sigură (HTTPS)",
    pass: "Site-ul se deschide prin HTTPS.",
    warn: "Site-ul nu folosește HTTPS peste tot.",
    fail: "Site-ul se deschide fără HTTPS, iar browserul îl poate marca „Nesigur”. Instalează un certificat și redirecționează toate paginile.",
  },
  indexable: {
    label: "Poate fi indexat",
    pass: "Pagina nu blochează motoarele de căutare.",
    warn: "Indexarea este limitată parțial.",
    fail: "Pagina cere să nu fie indexată sau robots.txt o blochează. Cât timp rămâne așa, nu are cum să apară normal în Google.",
  },
  viewport: {
    label: "Pregătit pentru telefon",
    pass: "Pagina își adaptează lățimea la ecranul telefonului.",
    warn: "Setarea pentru telefon este incompletă.",
    fail: "Lipsește setarea pentru ecrane mici. Pe telefon, pagina apare micșorată și greu de citit.",
  },
  title: {
    label: "Titlul paginii",
    pass: "Titlul există și are o lungime bună.",
    warn: "Titlul este prea scurt sau prea lung. Scrie ce faci și unde, în cel mult 60–70 de caractere.",
    fail: "Pagina nu are titlu. Este primul lucru pe care îl vede cineva în rezultatele căutării.",
  },
  description: {
    label: "Descrierea",
    pass: "Descrierea există și are o lungime bună.",
    warn: "Descrierea este prea scurtă sau prea lungă. Țintește între 60 și 170 de caractere.",
    fail: "Lipsește descrierea. Google alege singur un fragment din pagină, iar rezultatul poate fi neclar.",
  },
  headings: {
    label: "Titlul principal (H1)",
    pass: "Pagina are un singur titlu principal.",
    warn: "Pagina are mai multe titluri principale. Păstrează unul, care spune despre ce este pagina.",
    fail: "Pagina nu are titlu principal în codul inițial.",
  },
  speed: {
    label: "Timpul de răspuns al serverului",
    pass: "Serverul răspunde repede.",
    warn: "Serverul răspunde cam încet. Verifică găzduirea și memoria cache.",
    fail: "Serverul răspunde foarte încet, iar vizitatorii de pe telefon așteaptă și mai mult.",
  },
  sitemap: {
    label: "Harta site-ului",
    pass: "Am găsit o hartă a site-ului.",
    warn: "Nu am găsit o hartă a site-ului. Ea ajută Google să descopere toate paginile.",
    fail: "Harta site-ului nu se poate citi.",
  },
  structuredData: {
    label: "Date structurate",
    pass: "Pagina are date structurate.",
    warn: "Nu am găsit date structurate. Ele spun clar motoarelor de căutare numele, adresa și programul firmei.",
    fail: "Datele structurate conțin o eroare și nu pot fi citite.",
  },
};

export function describeValue(check: Check): string | null {
  if (check.value === undefined) return null;
  if (check.id === "speed") return `${check.value} ms`;
  if (check.id === "headings") return `${check.value} găsite`;
  return `${check.value} caractere`;
}
