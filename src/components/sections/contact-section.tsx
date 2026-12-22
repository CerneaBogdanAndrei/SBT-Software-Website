import type { ReactNode } from "react";
import { LeadForm } from "@/components/forms/lead-form";
import { CallButton, WhatsAppButton } from "@/components/ui/contact-buttons";
import { Keep, keepHyphens } from "@/components/ui/keep-hyphens";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import type { ServiceId } from "@/config/services";
import { formAnchor } from "@/lib/quote-link";

export function ContactSection({
  page,
  heading,
  intro,
  service,
  messageLabel,
  messageHint,
  submitLabel,
}: {
  page: PageId;
  heading: string;
  intro: ReactNode;
  service?: ServiceId | null;
  messageLabel?: string;
  messageHint?: string;
  submitLabel?: string;
}) {
  const selected = service === undefined ? pages[page].service : service;
  return (
    <section
      id={formAnchor}
      aria-labelledby={`${formAnchor}-titlu`}
      className="border-t border-grey-200"
    >
      <div className="grid lg:grid-cols-[5fr_7fr]">
        <div className="bg-accent px-[clamp(1rem,4vw,2.5rem)] py-12 lg:py-20 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          <h2 id={`${formAnchor}-titlu`} className="display-2">
            {keepHyphens(heading)}
          </h2>
          <div className="mt-5 max-w-[42ch] space-y-3 text-lg">
            <Keep>{intro}</Keep>
          </div>
          <div className="mt-8 flex flex-col items-start gap-3">
            <CallButton page={page} service={selected} />
            <WhatsAppButton page={page} service={selected} />
            {brand.email ? (
              <a
                href={`mailto:${brand.email}`}
                className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
              >
                {brand.email}
              </a>
            ) : null}
          </div>
          <OpeningHours className="mt-6" />
        </div>
        <div className="relative px-[clamp(1rem,4vw,2.5rem)] py-12 lg:py-20 lg:pr-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))] lg:pl-14">
          <noscript>
            <p className="mb-6 rounded-md bg-grey-100 p-4 font-semibold">
              Formularul are nevoie de JavaScript. Dacă este oprit, folosește datele de contact de
              pe această pagină.
            </p>
          </noscript>
          <LeadForm
            page={page}
            sourcePath={pages[page].path}
            service={selected}
            contact={{ phone: brand.phone, email: brand.email }}
            messageLabel={messageLabel}
            messageHint={messageHint}
            submitLabel={submitLabel}
          />
        </div>
      </div>
    </section>
  );
}

export function OpeningHours({ className = "" }: { className?: string }) {
  if (!company.openingHours) return null;
  return (
    <dl className={className}>
      {company.openingHours.map((hours) => (
        <div key={hours.label} className="flex gap-3">
          <dt className="font-bold">{hours.label}</dt>
          <dd>
            {hours.opens}–{hours.closes}
          </dd>
        </div>
      ))}
    </dl>
  );
}
