import Link from "next/link";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { footerNavigation } from "@/config/navigation";
import { pages, type PageId } from "@/config/pages";
import { formatPhone, telHref } from "@/lib/contact-links";
import { consumerAuthority, disputeResolution } from "@/config/legal";
import { isPageAvailable } from "@/lib/content/availability";

export function Footer({ page }: { page: PageId | null }) {
  const legalFacts = [
    company.legalName,
    company.cui ? `CUI ${company.cui}` : null,
    company.tradeRegisterNumber ? `Nr. reg. com. ${company.tradeRegisterNumber}` : null,
    company.registeredOffice ? `Sediu social: ${company.registeredOffice}` : null,
  ].filter((fact): fact is string => fact !== null);
  const linkClass =
    "inline-flex min-h-11 items-center underline-offset-4 hover:text-accent hover:underline";

  return (
    <footer className="site-footer on-ink bg-ink text-paper">
      <div className="container-site grid gap-x-8 gap-y-10 pt-14 pb-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_repeat(4,1fr)]">
        <div className="sm:col-span-2 lg:col-span-1">
          <p className="display-3">{brand.name}</p>
          <p className="mt-3 max-w-[32ch] text-grey-200">
            Lucrăm la sediul tău în {company.onSiteAreas.join(" și ")} și la distanță în toată{" "}
            {company.remoteArea}.
          </p>
          <ul className="mt-4">
            {brand.phone ? (
              <li>
                <a
                  href={telHref(brand.phone)}
                  data-event="call_click"
                  data-page={page ?? undefined}
                  className={linkClass}
                >
                  {formatPhone(brand.phone)}
                </a>
              </li>
            ) : null}
            {brand.email ? (
              <li>
                <a href={`mailto:${brand.email}`} className={linkClass}>
                  {brand.email}
                </a>
              </li>
            ) : null}
          </ul>
        </div>
        {footerNavigation.map((group) => (
          <nav key={group.heading} aria-label={group.heading}>
            <h2 className="font-display text-lg font-semibold">{group.heading}</h2>
            <ul className="mt-2">
              {group.pages.filter(isPageAvailable).map((id) => (
                <li key={id}>
                  <Link href={pages[id].path} className={linkClass}>
                    {pages[id].name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="container-site text-sm text-grey-200">
        <div className="border-t border-grey-700 py-6">
          {legalFacts.length > 0 ? <p>{legalFacts.join(" · ")}</p> : null}
          <div className="mt-2 flex flex-wrap items-center gap-x-8 gap-y-3">
            <a href={disputeResolution.href} rel="noopener">
              <picture>
                <img
                  src={disputeResolution.image.src}
                  width={disputeResolution.image.width}
                  height={disputeResolution.image.height}
                  alt={disputeResolution.label}
                  className="max-w-none"
                />
              </picture>
            </a>
            <a href={consumerAuthority.href} rel="noopener" className={`${linkClass} underline`}>
              Protecția consumatorilor: {consumerAuthority.label}
            </a>
          </div>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="container-site pt-2 pb-8 font-display text-[clamp(2.75rem,15.2vw,13rem)] leading-none font-bold tracking-[-0.04em] whitespace-nowrap text-accent select-none"
      >
        {brand.name}
      </p>
    </footer>
  );
}
