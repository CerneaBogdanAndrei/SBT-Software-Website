import type { ReactNode } from "react";
import { keepHyphens } from "@/components/ui/keep-hyphens";

export function PageHero({
  title,
  lead,
  actions,
  aside,
  tone = "accent",
}: {
  title: string;
  lead: ReactNode;
  actions?: ReactNode;
  aside?: ReactNode;
  tone?: "accent" | "paper" | "ink";
}) {
  const tones = {
    accent: "bg-accent text-ink",
    paper: "bg-paper text-ink",
    ink: "on-ink bg-ink text-paper",
  };
  return (
    <section className={`page-hero ${tones[tone]}`}>
      <div className="container-site pt-10 pb-12 sm:pt-14 lg:pt-16 lg:pb-14">
        <h1 className="max-w-[19ch] display-1">{keepHyphens(title)}</h1>
        <div
          className={`mt-8 grid gap-8 lg:mt-10 lg:gap-14 ${aside ? "lg:grid-cols-[7fr_5fr] lg:items-end" : ""}`}
        >
          <div>
            <div className="max-w-[56ch] space-y-3 text-lg sm:text-xl sm:leading-normal">
              {lead}
            </div>
            {actions ? (
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">{actions}</div>
            ) : null}
          </div>
          {aside}
        </div>
      </div>
    </section>
  );
}
