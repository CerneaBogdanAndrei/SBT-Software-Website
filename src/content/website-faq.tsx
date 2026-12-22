import type { AccordionItem } from "@/components/ui/accordion";

export const websiteFaq: AccordionItem[] = [
  {
    id: "facebook",
    title: "Am pagină de Facebook. Mai am nevoie de site?",
    content: (
      <p>
        Pagina de Facebook ajută, dar nu o controlezi tu și se găsește greu în Google după serviciu și
        oraș. Site-ul răspunde la întrebările clientului și îl trimite direct la telefonul tău.
      </p>
    ),
  },
  {
    id: "costuri-anuale",
    title: "Ce plătesc după lansare?",
    content: (
      <p>
        Domeniul și găzduirea se plătesc periodic. În ofertă vezi separat aceste costuri și costul
        întreținerii, dacă o alegi. Nu este obligatorie.
      </p>
    ),
  },
  {
    id: "modificari",
    title: "Pot modifica singur textele și pozele?",
    content: (
      <p>
        Da. Îți arătăm cum schimbi lucrurile care se modifică des, de exemplu programul, prețurile și
        pozele. Pentru restul ne scrii nouă.
      </p>
    ),
  },
  {
    id: "site-vechi",
    title: "Am deja un site vechi. Îl puteți reface?",
    content: (
      <p>
        Da. Păstrăm domeniul și conținutul bun, iar adresele paginilor vechi le trimitem spre cele noi,
        ca să nu pierzi vizitele din Google.
      </p>
    ),
  },
  {
    id: "prima-pagina",
    title: "Voi apărea pe prima pagină în Google?",
    content: (
      <p>
        Nu putem promite asta și nici altcineva nu poate. Site-ul este construit corect pentru
        căutare, iar profilul Google te ajută local. Poziția depinde și de concurență, recenzii și
        timp.
      </p>
    ),
  },
];
