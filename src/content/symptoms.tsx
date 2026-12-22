import type { AccordionItem } from "@/components/ui/accordion";
import { Keep } from "@/components/ui/keep-hyphens";

function Answer({ causes, next }: { causes: string; next: string }) {
  return (
    <>
      <p>
        <strong>Cauze probabile:</strong> <Keep>{causes}</Keep>
      </p>
      <p>
        <strong>Ce faci acum:</strong> <Keep>{next}</Keep>
      </p>
    </>
  );
}

export const symptoms: AccordionItem[] = [
  {
    id: "nu-porneste",
    title: "Nu pornește",
    content: (
      <Answer
        causes="încărcătorul sau mufa de alimentare, bateria, sursa la un PC, memoria RAM sau placa de bază."
        next="Încearcă altă priză și, dacă ai, alt încărcător potrivit. La laptop, ține apăsat butonul de pornire 30 de secunde cu încărcătorul scos, apoi încearcă din nou. Dacă nu reacționează, contactează-ne."
      />
    ),
  },
  {
    id: "merge-greu",
    title: "Merge greu",
    content: (
      <Answer
        causes="disc clasic în loc de SSD, memorie insuficientă, prea multe programe la pornire, un virus sau un disc care cedează."
        next="Repornește-l și verifică spațiul liber pe disc. Dacă auzi zgomote de la disc sau fișierele se deschid cu erori, copiază ce ai important și oprește-l."
      />
    ),
  },
  {
    id: "se-incalzeste",
    title: "Se încălzește sau se oprește singur",
    content: (
      <Answer
        causes="praf în sistemul de răcire, pastă termică uscată sau un ventilator defect."
        next="Folosește-l pe o suprafață tare, nu pe pat sau pe pernă. Dacă se oprește singur, nu îl mai forța: căldura poate defecta placa."
      />
    ),
  },
  {
    id: "ecran-spart",
    title: "Ecranul e spart sau rămâne negru",
    content: (
      <Answer
        causes="panoul spart, cablul de imagine, iluminarea ecranului sau placa video."
        next="Conectează-l la un televizor sau la un monitor. Dacă acolo vezi imaginea, problema este cel mai probabil la ecran sau la cablu. Notează modelul exact de pe eticheta de dedesubt."
      />
    ),
  },
  {
    id: "fara-internet",
    title: "Nu are internet",
    content: (
      <Answer
        causes="routerul, setările de rețea, driverul plăcii Wi-Fi sau furnizorul de internet."
        next="Verifică dacă telefonul merge pe același Wi-Fi. Dacă nici el nu merge, repornește routerul și întreabă furnizorul. Dacă doar calculatorul nu merge, problema este la el."
      />
    ),
  },
  {
    id: "date-pierdute",
    title: "Am pierdut fișiere sau discul nu se mai vede",
    content: (
      <Answer
        causes="fișiere șterse, un disc care cedează sau sistemul de fișiere deteriorat."
        next="Oprește calculatorul și nu instala programe de recuperare pe același disc, pentru că pot scrie peste fișiere. Recuperarea nu este garantată. Îți spunem ce șanse sunt după diagnosticare."
      />
    ),
  },
];
