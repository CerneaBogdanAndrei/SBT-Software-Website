import { DemoWindow } from "./window";

const states = [
  { name: "Primit", note: "Laptop cu încărcător", state: "done" },
  { name: "Diagnostic", note: "Bateria nu mai ține", state: "done" },
  { name: "Acordul tău", note: "Ai prețul, tu decizi", state: "now" },
  { name: "Reparație", note: "Începe după acord", state: "next" },
  { name: "Ridicare", note: "Cu garanția în scris", state: "next" },
] as const;

const dots = {
  done: "border-brand bg-brand text-paper",
  now: "border-brand bg-mint text-pine",
  next: "border-grey-500 bg-paper text-paper",
};

const stateNames = { done: "Gata", now: "Acum", next: "Urmează" };

export function RepairTicket({ className }: { className?: string }) {
  return (
    <DemoWindow
      title="Fișă de service"
      label="Exemplu de fișă de service: reparația așteaptă acordul clientului"
      className={className}
    >
      <ol className="px-4 py-2 sm:px-6">
        {states.map((item) => (
          <li
            key={item.name}
            aria-current={item.state === "now" ? "step" : undefined}
            className={`-mx-2 grid grid-cols-[1.5rem_1fr_auto] items-center gap-x-3 rounded-md px-2 py-2.5 ${item.state === "now" ? "bg-mint" : ""}`}
          >
            <span
              aria-hidden="true"
              className={`grid size-6 place-items-center rounded-full border-2 ${dots[item.state]}`}
            >
              {item.state === "done" ? (
                <svg viewBox="0 0 12 12" className="size-3" fill="none" stroke="currentColor">
                  <path d="M2 6.500l3 3 5-7" strokeWidth="2" />
                </svg>
              ) : null}
              {item.state === "now" ? <span className="size-2 rounded-full bg-brand" /> : null}
            </span>
            <span>
              <span className="block leading-snug font-semibold">{item.name}</span>
              <span className="block text-sm text-grey-700">{item.note}</span>
            </span>
            <span className="text-sm font-semibold">{stateNames[item.state]}</span>
          </li>
        ))}
      </ol>
    </DemoWindow>
  );
}
