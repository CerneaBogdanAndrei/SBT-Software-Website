import { Keep } from "@/components/ui/keep-hyphens";
import { DemoWindow } from "./window";

const rows = [
  { product: "Ulei motor 5W-30", place: "Raft A2", stock: 14, note: "Ajunge" },
  { product: "Filtru de aer", place: "Raft B1", stock: 2, note: "Comandă" },
  { product: "Plăcuțe de frână", place: "Raft B4", stock: 0, note: "Lipsă" },
  { product: "Lichid de parbriz", place: "Raft A1", stock: 31, note: "Ajunge" },
];

const notes: Record<string, string> = {
  Ajunge: "bg-grey-100",
  Comandă: "bg-mint font-semibold",
  Lipsă: "bg-pine text-paper font-semibold",
};

export function StockWindow({ className }: { className?: string }) {
  return (
    <DemoWindow
      title="Stocuri"
      label="Exemplu de aplicație pentru stocuri într-un service auto"
      className={className}
    >
      <div className="grid gap-x-6 sm:grid-cols-[1fr_12.5rem]">
        <table className="w-full text-left">
          <thead className="text-sm text-grey-700">
            <tr>
              <th className="py-3 pl-4 font-normal sm:pl-6">Produs</th>
              <th className="hidden px-3 py-3 font-normal xl:table-cell">Loc</th>
              <th className="px-2 py-3 text-right font-normal">Bucăți</th>
              <th className="py-3 pr-4 pl-2 font-normal sm:pr-0">Stare</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.product} className="border-t border-grey-200">
                <th scope="row" className="py-3.5 pl-4 leading-snug font-semibold sm:pl-6">
                  <Keep>{row.product}</Keep>
                </th>
                <td className="hidden px-3 whitespace-nowrap text-grey-700 xl:table-cell">
                  {row.place}
                </td>
                <td className="px-2 text-right tabular-nums">{row.stock}</td>
                <td className="py-3 pr-4 pl-2 sm:pr-0">
                  <span
                    className={`inline-block rounded-sm px-2 py-1 text-sm leading-tight ${notes[row.note]}`}
                  >
                    {row.note}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="border-t border-grey-200 bg-grey-100 p-4 sm:border-t-0 sm:border-l sm:p-5">
          <p className="font-semibold">Comandă pregătită</p>
          <ul className="mt-2 space-y-1 text-sm">
            <li>Filtru de aer</li>
            <li>Plăcuțe de frână</li>
          </ul>
          <p className="mt-3 rounded-md bg-brand px-3 py-2 text-center text-sm font-semibold text-paper">
            Trimite la furnizor
          </p>
        </div>
      </div>
    </DemoWindow>
  );
}
