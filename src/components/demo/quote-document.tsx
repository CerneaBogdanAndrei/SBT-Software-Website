import { company } from "@/config/company";
import { Keep } from "@/components/ui/keep-hyphens";
import { DemoWindow } from "./window";

const included = [
  "Pagini pentru fiecare serviciu",
  "Domeniu pe numele firmei tale",
  "Formular și buton de apel",
];

export function QuoteDocument() {
  const terms = [
    ["Preț", "Fix, scris aici înainte de start"],
    ["Codul", "Al tău, după plata integrală"],
    ["La sediu", company.onSiteAreas.join(" și ")],
    ["La distanță", `Toată ${company.remoteArea}`],
  ] as const;
  return (
    <DemoWindow title="Oferta ta" label="Exemplu de ofertă scrisă">
      <div className="p-5 sm:p-8">
        <p className="display-3">Site pentru service auto</p>
        <ul className="mt-4 space-y-2">
          {included.map((line) => (
            <li key={line} className="flex items-baseline justify-between gap-4">
              <span>{line}</span>
              <span className="text-sm font-semibold text-brand">inclus</span>
            </li>
          ))}
        </ul>
        <dl className="mt-6 border-t-2 border-brand pt-3">
          {terms.map(([term, value]) => (
            <div key={term} className="grid grid-cols-[6.5rem_1fr] gap-3 py-1.5">
              <dt className="text-grey-700">{term}</dt>
              <dd className="font-semibold">
                <Keep>{value}</Keep>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </DemoWindow>
  );
}
