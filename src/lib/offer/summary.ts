import { clientTypes, offerItems, type ClientTypeId, type OfferItem } from "@/config/offers";
import { formatMoney, missingPriceLabel, type Money } from "@/config/pricing";
import type { ServiceId } from "@/config/services";

export const offerParameter = "produs";

export function chosenItems(ids: readonly string[]): OfferItem[] {
  return offerItems.filter((item) => ids.includes(item.id));
}

export function idsFromSearch(search: string): string[] {
  const requested = new URLSearchParams(search).getAll(offerParameter);
  return chosenItems(requested).map((item) => item.id);
}

export function serviceForItems(items: readonly OfferItem[]): ServiceId {
  const found = new Set(items.map((item) => item.service));
  const [only] = found;
  if (!only) return "altceva";
  return found.size === 1 ? only : "pachet";
}

function sum(items: readonly OfferItem[]): Money | null {
  const prices = items.map((item) => item.price).filter((price) => price !== null);
  const [first] = prices;
  if (!first) return null;
  const comparable = prices.every(
    (price) => price.currency === first.currency && price.vatIncluded === first.vatIncluded,
  );
  if (!comparable) return null;
  const cents = prices.reduce((total, price) => total + Math.round(price.amount * 100), 0);
  return { ...first, amount: cents / 100 };
}

export type OfferTotals = { once: Money | null; monthly: Money | null; unpriced: number };

export function offerTotals(items: readonly OfferItem[]): OfferTotals {
  return {
    once: sum(items.filter((item) => item.billing === "o singură dată")),
    monthly: sum(items.filter((item) => item.billing === "pe lună")),
    unpriced: items.filter((item) => item.price === null).length,
  };
}

export function itemPrice(item: OfferItem): string {
  if (!item.price) return missingPriceLabel;
  const amount = `de la ${formatMoney(item.price)}`;
  return item.billing === "pe lună" ? `${amount} pe lună` : amount;
}

export function totalLines(totals: OfferTotals): { label: string; value: string }[] {
  const lines = [];
  if (totals.once)
    lines.push({ label: "O singură dată", value: `de la ${formatMoney(totals.once)}` });
  if (totals.monthly)
    lines.push({ label: "Pe lună", value: `de la ${formatMoney(totals.monthly)}` });
  if (lines.length > 0 && totals.unpriced > 0) {
    lines.push({ label: "Fără preț afișat", value: `${totals.unpriced}, le calculăm în ofertă` });
  }
  return lines;
}

export function offerMessage(clientType: ClientTypeId | null, items: readonly OfferItem[]): string {
  if (items.length === 0) return "";
  const type = clientTypes.find((entry) => entry.id === clientType);
  return [
    "Bună! Vreau o ofertă pentru:",
    ...items.map((item) =>
      item.price ? `- ${item.label} (${itemPrice(item)})` : `- ${item.label}`,
    ),
    ...(type ? ["", `Pentru: ${type.label}`] : []),
    "",
    "Detalii: ",
  ].join("\n");
}
