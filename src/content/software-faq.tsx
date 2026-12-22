import type { AccordionItem } from "@/components/ui/accordion";

export const softwareFaq: AccordionItem[] = [
  {
    id: "gata-facut",
    title: "Nu e mai simplu să cumpăr un program gata făcut?",
    content: (
      <p>
        Uneori da, și îți spunem. O aplicație la comandă merită când programele existente te obligă să
        lucrezi altfel sau când plătești mai multe abonamente care nu comunică între ele.
      </p>
    ),
  },
  {
    id: "date-existente",
    title: "Ce se întâmplă cu datele pe care le am în Excel?",
    content: (
      <p>
        Le importăm. Înainte de import le verificăm și îți arătăm dublurile și rândurile incomplete, ca
        să pornești cu date curate.
      </p>
    ),
  },
  {
    id: "unde-ruleaza",
    title: "Unde rulează aplicația?",
    content: (
      <p>
        Pe un server din Uniunea Europeană sau pe serverul tău, dacă ai unul. Stabilim asta în ofertă,
        împreună cu cine face copiile de siguranță.
      </p>
    ),
  },
  {
    id: "schimbari",
    title: "Ce fac dacă îmi dau seama pe parcurs că vreau altceva?",
    content: (
      <p>
        De aceea lucrăm pe etape. Ce se schimbă intră în etapa următoare, cu preț propriu, iar ce este
        deja livrat rămâne în folosință.
      </p>
    ),
  },
];
