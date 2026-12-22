"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { Button, buttonClass, ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { clientTypes, offerGroups, type ClientTypeId, type OfferItem } from "@/config/offers";
import { track } from "@/lib/analytics/events";
import { formatPhone, whatsappHref } from "@/lib/contact-links";
import {
  chosenItems,
  idsFromSearch,
  itemPrice,
  offerMessage,
  offerTotals,
  serviceForItems,
  totalLines,
} from "@/lib/offer/summary";
import { formAnchor } from "@/lib/quote-link";
import { LeadForm } from "./lead-form";

const page = "oferta";
const path = "/cere-oferta";

const noSubscription = () => () => undefined;
const today = () =>
  new Intl.DateTimeFormat("ro-RO", { dateStyle: "long", timeZone: "Europe/Bucharest" }).format();

type OfferBuilderProps = {
  contact: { phone: string | null; email: string | null };
  whatsapp: string | null;
  brandName: string;
};

export function OfferBuilder({ contact, whatsapp, brandName }: OfferBuilderProps) {
  const search = useSyncExternalStore(
    noSubscription,
    () => window.location.search,
    () => "",
  );
  const [clientType, setClientType] = useState<ClientTypeId | null>(null);
  const [picked, setPicked] = useState<string[] | null>(null);
  const [edited, setEdited] = useState<string | null>(null);
  const ids = useMemo(() => picked ?? idsFromSearch(search), [picked, search]);
  const items = chosenItems(ids);
  const generated = offerMessage(clientType, items);
  const message = edited ?? generated;

  function toggle(item: OfferItem) {
    const selected = ids.includes(item.id);
    if (!selected) track("service_select", { page, service: item.service });
    setPicked(selected ? ids.filter((id) => id !== item.id) : [...ids, item.id]);
  }

  return (
    <>
      <div className="no-print container-site grid items-start gap-12 section-y lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-14">
        <div className="grid gap-12">
          <fieldset>
            <legend className="display-3">1. Pentru cine este?</legend>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {clientTypes.map((type) => (
                <label
                  key={type.id}
                  className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-md border border-grey-500 px-4 py-3 font-bold ${clientType === type.id ? "bg-accent" : ""}`}
                >
                  <input
                    type="radio"
                    name="tip-client"
                    checked={clientType === type.id}
                    onChange={() => setClientType(type.id)}
                    className="size-5 shrink-0 accent-brand"
                  />
                  {type.label}
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <h2 className="display-3">2. Ce ai nevoie?</h2>
            {offerGroups.map((group) => (
              <fieldset key={group.id} className="mt-7">
                <legend className="font-bold">{group.heading}</legend>
                <div className="mt-3 overflow-hidden rounded-lg border border-grey-500">
                  {group.items.map((item) => (
                    <ItemRow
                      key={item.id}
                      item={item}
                      selected={ids.includes(item.id)}
                      onToggle={() => toggle(item)}
                    />
                  ))}
                </div>
              </fieldset>
            ))}
          </div>
        </div>
        <Summary
          items={items}
          whatsappLink={whatsapp && items.length > 0 ? whatsappHref(whatsapp, message) : null}
          onReset={() => {
            setPicked([]);
            setClientType(null);
            setEdited(null);
          }}
        />
      </div>
      <section
        id={formAnchor}
        aria-labelledby={`${formAnchor}-titlu`}
        className="no-print bg-grey-100"
      >
        <div className="relative container-site max-w-3xl! section-y">
          <h2 id={`${formAnchor}-titlu`} className="display-2">
            3. Trimite cererea
          </h2>
          <p className="mt-4 text-lg">
            Primești oferta în scris. Dacă ne lipsește ceva ca să calculăm, te sunăm.
          </p>
          <noscript>
            <p className="mt-6 rounded-md bg-paper p-4 font-semibold">
              Configuratorul are nevoie de JavaScript. Dacă este oprit, folosește datele de contact
              din josul paginii.
            </p>
          </noscript>
          {edited !== null && edited !== generated && items.length > 0 ? (
            <Button tone="outline" className="mt-6" onClick={() => setEdited(null)}>
              Rescrie mesajul după selecția de acum
            </Button>
          ) : null}
          <div className="mt-8">
            <LeadForm
              page={page}
              sourcePath={path}
              service={serviceForItems(items)}
              contact={contact}
              messageLabel="Mesajul tău"
              messageHint="Poți schimba textul și adăuga detalii."
              prefill={{ message, onMessageChange: setEdited }}
            />
          </div>
        </div>
      </section>
      <PrintSheet
        items={items}
        clientType={clientType}
        brandName={brandName}
        contactLine={[contact.phone ? formatPhone(contact.phone) : null, contact.email]
          .filter(Boolean)
          .join(" · ")}
      />
    </>
  );
}

function ItemRow({
  item,
  selected,
  onToggle,
}: {
  item: OfferItem;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className={`grid cursor-pointer grid-cols-[auto_1fr] gap-x-4 border-b border-grey-400 p-4 last:border-b-0 sm:grid-cols-[auto_1fr_auto] sm:items-center ${selected ? "bg-accent" : ""}`}
    >
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        className="mt-0.5 size-6 shrink-0 accent-brand sm:mt-0"
      />
      <span>
        <span className="block font-bold">{item.label}</span>
        <span className="block text-grey-700">{item.detail}</span>
      </span>
      <span className="col-start-2 mt-1 font-bold sm:col-start-3 sm:mt-0 sm:text-right">
        {item.price ? itemPrice(item) : "Preț în ofertă"}
      </span>
    </label>
  );
}

function Summary({
  items,
  whatsappLink,
  onReset,
}: {
  items: OfferItem[];
  whatsappLink: string | null;
  onReset: () => void;
}) {
  const totals = totalLines(offerTotals(items));
  return (
    <aside
      aria-labelledby="selectie-titlu"
      className="on-ink rounded-lg bg-ink p-6 text-paper lg:sticky lg:top-24"
    >
      <h2 id="selectie-titlu" className="display-3">
        Selecția ta
      </h2>
      <div aria-live="polite">
        {items.length === 0 ? (
          <p className="mt-3">Nu ai ales nimic încă. Poți cere ofertă și fără să bifezi.</p>
        ) : (
          <ul className="mt-4 border-t border-accent/50">
            {items.map((item) => (
              <li key={item.id} className="border-b border-accent/30 py-2.5 font-semibold">
                {item.label}
              </li>
            ))}
          </ul>
        )}
        {totals.length > 0 ? (
          <dl className="mt-4 grid gap-1">
            {totals.map((line) => (
              <div key={line.label} className="flex flex-wrap justify-between gap-x-4">
                <dt>{line.label}</dt>
                <dd className="font-bold text-accent">{line.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>
      <div className="mt-6 grid gap-3">
        <ButtonLink href={`#${formAnchor}`} tone="accent">
          Cere ofertă
        </ButtonLink>
        {whatsappLink ? (
          <a
            href={whatsappLink}
            target="_blank"
            rel="noopener"
            data-event="whatsapp_click"
            data-page={page}
            className={buttonClass("outline-light")}
          >
            <Icon name="chat" />
            Trimite pe WhatsApp
          </a>
        ) : null}
        {items.length > 0 ? (
          <>
            <Button tone="outline-light" onClick={() => window.print()}>
              Salvează ca PDF
            </Button>
            <button
              type="button"
              onClick={onReset}
              className="min-h-11 font-bold underline underline-offset-4"
            >
              Golește selecția
            </button>
          </>
        ) : null}
      </div>
      <p className="mt-5 text-sm text-grey-200">
        Lista este o estimare. Prețul final este cel din oferta scrisă.
      </p>
    </aside>
  );
}

function PrintSheet({
  items,
  clientType,
  brandName,
  contactLine,
}: {
  items: OfferItem[];
  clientType: ClientTypeId | null;
  brandName: string;
  contactLine: string;
}) {
  const date = useSyncExternalStore(noSubscription, today, () => "");
  const type = clientTypes.find((entry) => entry.id === clientType);
  if (items.length === 0) return null;
  return (
    <div aria-hidden="true" className="print-sheet hidden">
      <p className="text-2xl font-bold">{brandName}</p>
      <p>{contactLine}</p>
      <p className="mt-8 text-xl font-bold">Lista pentru cererea de ofertă</p>
      <p>
        {date}
        {type ? ` · ${type.label}` : ""}
      </p>
      <table className="mt-6 w-full border-collapse text-left">
        <tbody>
          {items.map((item) => (
            <tr key={item.id} className="border-y border-ink">
              <td className="py-2 pr-4">
                <span className="block font-bold">{item.label}</span>
                {item.detail}
              </td>
              <td className="py-2 text-right">{item.price ? itemPrice(item) : "Preț în ofertă"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {totalLines(offerTotals(items)).map((line) => (
        <p key={line.label} className="mt-2 text-right">
          {line.label}: <span className="font-bold">{line.value}</span>
        </p>
      ))}
      <p className="mt-8 text-sm">
        Document informativ. Prețul final este cel din oferta scrisă, după ce discutăm detaliile.
      </p>
    </div>
  );
}
