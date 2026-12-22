import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { keepHyphens } from "@/components/ui/keep-hyphens";
import { brand } from "@/config/brand";
import { company } from "@/config/company";
import { pages, type PageId } from "@/config/pages";
import { formatMoney, pricing } from "@/config/pricing";
import { formatPhone, telHref } from "@/lib/contact-links";
import { isPageAvailable } from "@/lib/content/availability";

function BrandName() {
  return <>{brand.name}</>;
}

function CompanyFacts() {
  const facts = [
    ["Denumire", company.legalName ?? brand.name],
    ["CUI", company.cui],
    ["Număr la registrul comerțului", company.tradeRegisterNumber],
    ["Sediu social", company.registeredOffice],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]));
  return (
    <dl className="border-y border-grey-400">
      {facts.map(([label, value]) => (
        <div
          key={label}
          className="grid gap-x-6 border-b border-grey-200 py-3 last:border-0 sm:grid-cols-[14rem_1fr]"
        >
          <dt className="font-bold">{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      {brand.email ? (
        <div className="grid gap-x-6 border-b border-grey-200 py-3 last:border-0 sm:grid-cols-[14rem_1fr]">
          <dt className="font-bold">Email</dt>
          <dd>
            <a href={`mailto:${brand.email}`}>{brand.email}</a>
          </dd>
        </div>
      ) : null}
      {brand.phone ? (
        <div className="grid gap-x-6 py-3 sm:grid-cols-[14rem_1fr]">
          <dt className="font-bold">Telefon</dt>
          <dd>
            <a href={telHref(brand.phone)}>{formatPhone(brand.phone)}</a>
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

function PageLink({ to, children }: { to: PageId; children?: ReactNode }) {
  const label = children ?? pages[to].name;
  return isPageAvailable(to) ? <Link href={pages[to].path}>{label}</Link> : <>{label}</>;
}

function RetentionPeriod() {
  return <>{company.leadRetentionMonths.proposed} luni</>;
}

function RepairWarranty() {
  return pricing.repairWarranty ? (
    <p>Garanția pentru reparații: {pricing.repairWarranty}.</p>
  ) : (
    <p>Durata garanției este trecută pe fișa de service, pentru fiecare reparație.</p>
  );
}

function DiagnosisPrice() {
  return pricing.diagnosis.price ? (
    <>Diagnosticarea costă {formatMoney(pricing.diagnosis.price)}.</>
  ) : (
    <>Costul diagnosticării ți-l spunem înainte să ne lași echipamentul.</>
  );
}

function UncollectedDevices() {
  return pricing.uncollectedAfterDays !== null ? (
    <p>
      Un echipament se consideră neridicat după {pricing.uncollectedAfterDays} de zile de la data la
      care te-am anunțat că este gata.
    </p>
  ) : (
    <p>Termenul de ridicare este trecut pe fișa de service pe care o semnezi la predare.</p>
  );
}

function WebsitePrice() {
  return pricing.startingPrices.website ? (
    <p>
      La noi, un site de prezentare pornește de la {formatMoney(pricing.startingPrices.website)}.
    </p>
  ) : null;
}

function TableFrame(props: ComponentProps<"table">) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="Tabel"
      className="overflow-x-auto rounded-lg border border-grey-400"
    >
      <table
        className="w-full border-collapse text-left text-base [&_td]:border-t [&_td]:border-grey-200 [&_td]:p-2.5 [&_td]:align-top sm:[&_td]:p-3 [&_th]:bg-grey-100 [&_th]:p-3 [&_th]:text-ink"
        {...props}
      />
    </div>
  );
}

export const mdxComponents = {
  BrandName,
  CompanyFacts,
  PageLink,
  RetentionPeriod,
  RepairWarranty,
  DiagnosisPrice,
  UncollectedDevices,
  WebsitePrice,
  table: TableFrame,
  p: ({ children }: { children?: ReactNode }) => <p>{keepHyphens(children)}</p>,
  li: ({ children }: { children?: ReactNode }) => <li>{keepHyphens(children)}</li>,
};
