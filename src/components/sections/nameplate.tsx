import type { ReactNode } from "react";

export type NameplateRow = { label: string; value: ReactNode };

export function Nameplate({ rows, label }: { rows: NameplateRow[]; label: string }) {
  return (
    <dl
      aria-label={label}
      className="self-start overflow-hidden rounded-lg border border-ink/25 lg:self-end"
    >
      {rows.map((row) => (
        <div
          key={row.label}
          className="grid grid-cols-[6.5rem_1fr] border-b border-ink/25 last:border-b-0 sm:grid-cols-[8rem_1fr]"
        >
          <dt className="px-4 py-3 text-sm leading-6 font-bold">{row.label}</dt>
          <dd className="px-4 py-3 leading-6">{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}
