import type { AccordionItem } from "@/components/ui/accordion";

export const assemblyFaq: AccordionItem[] = [
  {
    id: "piese-second-hand",
    title: "Montați și piese la mâna a doua?",
    content: (
      <p>
        Da, dar le testăm înainte și îți spunem ce am găsit. Pentru starea unei piese folosite, aduse
        de tine, nu putem oferi garanție.
      </p>
    ),
  },
  {
    id: "windows",
    title: "Instalați și sistemul de operare?",
    content: (
      <p>
        Da, împreună cu driverele. Pentru Windows ai nevoie de o licență valabilă. Dacă nu ai, îți
        spunem ce variante există. Putem instala și Linux.
      </p>
    ),
  },
  {
    id: "piesa-defecta",
    title: "Ce se întâmplă dacă o piesă nouă e defectă?",
    content: (
      <p>
        Îți spunem ce am testat și ce am găsit, ca să o poți schimba la magazin. Reluăm montajul după
        ce primești piesa înlocuită.
      </p>
    ),
  },
];
