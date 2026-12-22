import type { ReactNode } from "react";
import { keepHyphens } from "./keep-hyphens";

export type AccordionItem = { id: string; title: string; content: ReactNode; mark?: ReactNode };

export function Accordion({
  items,
  headingLevel: Heading = "h3",
  group,
}: {
  items: AccordionItem[];
  headingLevel?: "h2" | "h3";
  group?: string;
}) {
  return (
    <div className="border-b border-grey-400">
      {items.map((item) => (
        <details key={item.id} id={item.id} name={group} className="group border-t border-grey-400">
          <summary className="flex min-h-14 cursor-pointer list-none items-center gap-4 py-4 transition-colors duration-150 hover:bg-accent sm:px-3">
            {item.mark}
            <Heading className="grow display-3">{keepHyphens(item.title)}</Heading>
            <span aria-hidden="true" className="accordion-mark relative size-6 shrink-0" />
          </summary>
          <div className="max-w-[65ch] space-y-3 pb-6 sm:px-3">{keepHyphens(item.content)}</div>
        </details>
      ))}
    </div>
  );
}
