import type { ReactNode } from "react";
import { Keep, keepHyphens } from "@/components/ui/keep-hyphens";

export function PageHero({
  title,
  lead,
  actions,
  aside,
  visual,
}: {
  title: string;
  lead: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  visual?: ReactNode;
}) {
  const beside = visual ?? aside;
  return (
    <section className={`page-hero bg-accent text-ink ${visual ? "hero-tool" : ""}`}>
      <div
        className={`container-site grid gap-x-16 gap-y-10 pt-6 pb-12 lg:pt-10 lg:pb-20 ${beside ? "lg:grid-cols-[6fr_5fr]" : ""} ${visual ? "lg:items-center" : "lg:items-end"}`}
      >
        <div className="min-w-0">
          <h1 className={`display-1 ${visual ? "max-w-[16ch]" : "max-w-[20ch]"}`}>
            {keepHyphens(title)}
          </h1>
          <div className="mt-5 max-w-[56ch] space-y-3 text-lg">
            <Keep>{lead}</Keep>
          </div>
          {actions ? (
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>
          ) : null}
        </div>
        {visual ? <div className="min-w-0">{visual}</div> : aside}
      </div>
    </section>
  );
}
