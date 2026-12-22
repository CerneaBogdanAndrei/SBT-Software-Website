import { Keep } from "./keep-hyphens";

export function CheckList({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-4">
      {items.map((item) => (
        <li key={item} className="grid grid-cols-[1.75rem_1fr] gap-x-4 text-lg">
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-md bg-brand text-paper"
          >
            <svg viewBox="0 0 12 12" className="size-4" fill="none" stroke="currentColor">
              <path d="M2 6.500l3 3 5-7" strokeWidth="2" />
            </svg>
          </span>
          <span>
            <Keep>{item}</Keep>
          </span>
        </li>
      ))}
    </ul>
  );
}
