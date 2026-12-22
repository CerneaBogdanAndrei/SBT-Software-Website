import { Keep } from "@/components/ui/keep-hyphens";

export type Step = { title: string; text: string };

export function Steps({
  heading,
  intro,
  steps,
  tone = "soft",
}: {
  heading: string;
  intro?: string;
  steps: Step[];
  tone?: "soft" | "paper";
}) {
  return (
    <section aria-label={heading} className={tone === "soft" ? "bg-grey-100" : "bg-paper"}>
      <div className="container-site section-y">
        <div className="grid gap-x-14 gap-y-4 lg:grid-cols-2 lg:items-end">
          <h2 className="max-w-[20ch] display-2">{heading}</h2>
          {intro ? <p className="max-w-[52ch] text-lg text-grey-700">{intro}</p> : null}
        </div>
        <ol className="mt-10 grid lg:mt-14 lg:auto-cols-fr lg:grid-flow-col">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="relative grid grid-cols-[2.75rem_1fr] gap-x-5 pb-9 before:absolute before:top-11 before:bottom-0 before:left-[1.3125rem] before:w-0.5 before:bg-brand last:pb-0 last:before:hidden lg:block lg:pr-6 lg:pb-0 lg:before:top-[1.3125rem] lg:before:right-0 lg:before:bottom-auto lg:before:left-11 lg:before:h-0.5 lg:before:w-auto"
            >
              <span
                aria-hidden="true"
                className="relative grid size-11 place-items-center rounded-full bg-brand font-display text-xl font-bold text-paper"
              >
                {index + 1}
              </span>
              <div className="pt-1.5 lg:pt-5">
                <h3 className="display-3">{step.title}</h3>
                <p className="mt-1 text-grey-700">
                  <Keep>{step.text}</Keep>
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
