import type { AccordionItem } from "@/components/ui/accordion";

export const seoFaq: AccordionItem[] = [
  {
    id: "cand-se-vede",
    title: "Când se vede o schimbare?",
    content: (
      <p>
        Corecturile tehnice se pot vedea după ce Google recitește paginile. Paginile și textele noi au
        nevoie, de regulă, de câteva luni. Raportul lunar arată ce s-a schimbat.
      </p>
    ),
  },
  {
    id: "doar-geo",
    title: "Pot cere doar partea de AI?",
    content: (
      <p>
        Nu o vindem separat. Asistenții AI citesc aceleași pagini ca motoarele de căutare, deci fără o
        bază corectă nu au ce să citeze.
      </p>
    ),
  },
  {
    id: "acces",
    title: "De ce acces aveți nevoie pentru audit?",
    content: (
      <p>
        Pentru început, doar de adresa site-ului. Dacă ai Google Search Console, un acces de citire ne
        arată căutările reale prin care ajung oamenii la tine.
      </p>
    ),
  },
  {
    id: "linkuri",
    title: "Cumpărați linkuri?",
    content: (
      <p>
        Nu. Încalcă regulile Google și poate afecta site-ul. Lucrăm la pagini, la date corecte despre
        firmă și la mențiuni pe care le meriți.
      </p>
    ),
  },
];
