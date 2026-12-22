export type Step = { title: string; text: string };

export function Steps({
  heading,
  intro,
  steps,
  tone = "ink",
}: {
  heading: string;
  intro?: string;
  steps: Step[];
  tone?: "ink" | "paper";
}) {
  const ink = tone === "ink";
  return (
    <section
      aria-label={heading}
      className={ink ? "on-ink bg-ink text-paper" : "border-t-2 border-ink bg-paper"}
    >
      <div className="container-site section-y">
        <div className="grid gap-4 lg:grid-cols-2 lg:items-end">
          <h2 className="display-2">{heading}</h2>
          {intro ? (
            <p className={`max-w-[52ch] text-lg ${ink ? "text-grey-200" : "text-grey-700"}`}>
              {intro}
            </p>
          ) : null}
        </div>
        <ol
          className={`mt-10 grid lg:mt-14 lg:auto-cols-fr lg:grid-flow-col ${ink ? "border-accent" : "border-ink"} border-t-4`}
        >
          {steps.map((step, index) => (
            <li
              key={step.title}
              className={`grid grid-cols-[3.5rem_1fr] gap-x-4 border-b py-6 lg:block lg:border-b-0 lg:border-l lg:px-6 lg:py-8 lg:first:border-l-0 lg:first:pl-0 ${ink ? "border-grey-700" : "border-grey-400"}`}
            >
              <span
                aria-hidden="true"
                className={`text-5xl leading-none font-black [font-stretch:125%] lg:text-7xl ${ink ? "text-accent" : "text-ink"}`}
              >
                {index + 1}
              </span>
              <div className="lg:mt-6">
                <h3 className="display-3">{step.title}</h3>
                <p className={`mt-2 ${ink ? "text-grey-200" : "text-grey-700"}`}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
