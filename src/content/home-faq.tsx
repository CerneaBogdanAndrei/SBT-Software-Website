import type { AccordionItem } from "@/components/ui/accordion";
import { formatMoney, pricing } from "@/config/pricing";

export const homeFaq: AccordionItem[] = [
  {
    id: "cost",
    title: "Cât costă un site sau o aplicație?",
    content: (
      <p>
        {pricing.startingPrices.website
          ? `Un site pornește de la ${formatMoney(pricing.startingPrices.website)}. `
          : ""}
        Prețul depinde de numărul de pagini sau de funcții și de cât material ai deja. Primești o
        ofertă cu preț fix înainte să începem și știi exact ce include.
      </p>
    ),
  },
  {
    id: "durata",
    title: "Cât durează?",
    content: (
      <p>
        {pricing.websiteDuration ? `Pentru un site, de obicei ${pricing.websiteDuration}. ` : ""}
        Termenul este scris în ofertă. Cel mai des, întârzierile apar când lipsesc texte sau poze, așa
        că stabilim de la început cine ce pregătește.
      </p>
    ),
  },
  {
    id: "proprietate",
    title: "Cui îi aparțin codul și domeniul?",
    content: (
      <p>
        Ție. Domeniul se înregistrează pe numele firmei tale, iar codul și conținutul îți aparțin după
        plata integrală. Poți continua cu altă echipă oricând.
      </p>
    ),
  },
  {
    id: "garantie",
    title: "Primesc garanție la reparații?",
    content: (
      <p>
        Da, pentru lucrarea făcută și pentru piesele montate de noi.{" "}
        {pricing.repairWarranty
          ? `Durata: ${pricing.repairWarranty}.`
          : "Durata este trecută pe fișa de service, pentru că diferă de la o piesă la alta."}
      </p>
    ),
  },
];
