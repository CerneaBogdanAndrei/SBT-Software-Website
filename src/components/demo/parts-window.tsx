import { DemoWindow } from "./window";

const parts = [
  { name: "Procesor", note: "Același soclu cu placa", ok: true },
  { name: "Memorie", note: "Tipul corect", ok: true },
  { name: "Placă video", note: "Încape în carcasă", ok: true },
  { name: "Sursă", note: "Putere prea mică", ok: false },
];

export function PartsWindow() {
  return (
    <DemoWindow title="Lista ta de piese" label="Exemplu de listă de piese verificată">
      <ul className="divide-y divide-grey-200 px-4 sm:px-6">
        {parts.map((part) => (
          <li key={part.name} className="flex items-center justify-between gap-4 py-3.5">
            <span>
              <span className="block font-semibold">{part.name}</span>
              <span className="block text-sm text-grey-700">{part.note}</span>
            </span>
            <span
              className={`rounded-sm px-2 py-1 text-sm font-semibold ${part.ok ? "bg-mint" : "bg-pine text-paper"}`}
            >
              {part.ok ? "Se potrivește" : "De schimbat"}
            </span>
          </li>
        ))}
      </ul>
      <p className="bg-grey-100 px-4 py-3 text-sm sm:px-6">Afli asta înainte să cumperi.</p>
    </DemoWindow>
  );
}
