import { describe, expect, it } from "vitest";
import { defaultItemFor, offerItems, type OfferItem } from "@/config/offers";
import { pricing } from "@/config/pricing";
import { whatsappHref } from "@/lib/contact-links";
import { offerHref, offerHrefFrom } from "@/lib/quote-link";
import {
  chosenItems,
  idsFromSearch,
  offerMessage,
  offerTotals,
  serviceForItems,
  totalLines,
} from "@/lib/offer/summary";

const item = (extra: Partial<OfferItem>): OfferItem => ({
  id: "x",
  label: "Produs",
  detail: "",
  service: "site",
  price: null,
  billing: "o singură dată",
  ...extra,
});
const lei = (amount: number) => ({ amount, currency: "RON" as const, vatIncluded: true });

describe("offer builder", () => {
  it("has unique items and valid links to them", () => {
    const ids = offerItems.map((entry) => entry.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of Object.values(defaultItemFor)) expect(ids).toContain(id);
    for (const entry of pricing.websitePackages) expect(ids).toContain(entry.offerItem);
  });

  it("reads only known products from the address", () => {
    expect(idsFromSearch("?produs=montaj&produs=nimic&produs=montaj")).toEqual(["montaj"]);
    expect(offerHrefFrom("site")).toBe("/cere-oferta?produs=site-prezentare");
    expect(offerHrefFrom("oferta")).toBe("/cere-oferta#formular");
    expect(offerHref()).toBe("/cere-oferta");
  });

  it("picks the service saved with the request", () => {
    expect(serviceForItems([])).toBe("altceva");
    expect(serviceForItems([item({}), item({})])).toBe("site");
    expect(serviceForItems([item({}), item({ service: "seo" })])).toBe("pachet");
  });

  it("adds only known, comparable prices", () => {
    expect(totalLines(offerTotals([item({})]))).toEqual([]);
    const totals = offerTotals([
      item({ price: lei(100.1) }),
      item({ price: lei(200.2) }),
      item({ price: lei(50), billing: "pe lună" }),
      item({}),
    ]);
    expect(totals).toEqual({ once: lei(300.3), monthly: lei(50), unpriced: 1 });
    const mixed = [item({ price: lei(1) }), item({ price: { ...lei(1), currency: "EUR" } })];
    expect(offerTotals(mixed).once).toBeNull();
  });

  it("writes the message and passes it to WhatsApp", () => {
    const message = offerMessage("magazin", chosenItems(["gestiune", "site-prezentare"]));
    expect(message).toContain("- Site de prezentare");
    expect(message).toContain("- Program de gestiune");
    expect(message).toContain("Pentru: Magazin");
    expect(offerMessage("magazin", [])).toBe("");
    expect(whatsappHref("+40700000000", "Bună & da")).toBe(
      "https://wa.me/40700000000?text=Bun%C4%83%20%26%20da",
    );
  });
});
