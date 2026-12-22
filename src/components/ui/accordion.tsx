import type { ReactNode } from "react";

export type AccordionItem = { id: string; title: string; content: ReactNode };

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
    <div className="border-b-2 border-ink">
      {items.map((item) => (
        <details key={item.id} id={item.id} name={group} className="group border-t-2 border-ink">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-4 transition-colors duration-150 hover:bg-accent sm:px-3">
            <Heading className="display-3">{item.title}</Heading>
            <span aria-hidden="true" className="accordion-mark relative size-6 shrink-0" />
          </summary>
          <div className="max-w-[65ch] space-y-3 pb-6 sm:px-3">{item.content}</div>
        </details>
      ))}
    </div>
  );
}
