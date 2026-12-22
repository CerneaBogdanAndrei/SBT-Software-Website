import { DemoWindow } from "./window";

const rows = [
  { product: "Cablu HDMI", sold: 6, left: 25, bar: "w-4/5" },
  { product: "Mouse fără fir", sold: 4, left: 11, bar: "w-3/5" },
  { product: "Încărcător USB-C", sold: 3, left: 2, bar: "w-2/5" },
];

export function SalesWindow() {
  return (
    <>
      <DemoWindow title="Vândute azi" label="Exemplu cu produse vândute și stocul rămas">
        <ul className="divide-y divide-grey-200 px-4 sm:px-6">
          {rows.map((row) => (
            <li key={row.product} className="py-4">
              <span className="flex justify-between gap-4">
                <span className="font-semibold">{row.product}</span>
                <span className="tabular-nums">{row.sold} buc.</span>
              </span>
              <span className="mt-2 block h-2.5 rounded-sm bg-grey-200">
                <span className={`block h-full rounded-sm bg-brand ${row.bar}`} />
              </span>
              <span className="mt-1.5 block text-sm text-grey-700">Au rămas {row.left}</span>
            </li>
          ))}
        </ul>
      </DemoWindow>
      <p className="mt-6 text-sm">Desen explicativ. Programul real îl vezi la demonstrație.</p>
    </>
  );
}
