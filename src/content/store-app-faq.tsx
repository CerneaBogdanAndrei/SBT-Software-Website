import type { AccordionItem } from "@/components/ui/accordion";

export const storeAppFaq: AccordionItem[] = [
  {
    id: "cost-gestiune",
    title: "Cât costă programul?",
    content: (
      <p>
        Îl lansăm acum, iar prețul îl primești în scris după demonstrație. Nu îți cerem date de plată
        ca să îl vezi.
      </p>
    ),
  },
  {
    id: "produse-existente",
    title: "Trebuie să introduc din nou toate produsele?",
    content: (
      <p>
        Dacă ai lista într-un Excel sau într-un alt program, trimite-ne un exemplu înainte de
        demonstrație. Verificăm dacă o putem importa și îți spunem ce trebuie corectat.
      </p>
    ),
  },
  {
    id: "casa-de-marcat",
    title: "Se leagă de casa mea de marcat?",
    content: (
      <p>
        Depinde de model. Scrie-ne ce casă de marcat și ce program de contabilitate folosești, ca să
        verificăm înainte să ne vedem.
      </p>
    ),
  },
  {
    id: "inlocuieste-contabilul",
    title: "Înlocuiește programul de contabilitate?",
    content: (
      <p>
        Nu. Ține evidența stocurilor și a vânzărilor din magazin. Contabilitatea rămâne la contabilul
        tău, cu programul lui.
      </p>
    ),
  },
];
