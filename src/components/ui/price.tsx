import { formatMoney, missingPriceLabel, type Money, type PricePackage } from "@/config/pricing";
import { offerHref } from "@/lib/quote-link";
import { Keep } from "./keep-hyphens";

export function StartingPrice({ money }: { money: Money | null }) {
  return money ? <>de la {formatMoney(money)}</> : <>{missingPriceLabel}</>;
}

export function PriceTable({ packages }: { packages: PricePackage[] }) {
  return (
    <ul className="grid rounded-lg border border-grey-400 bg-paper lg:grid-cols-[1fr_1.15fr_1fr]">
      {packages.map((item, index) => (
        <li
          key={item.id}
          className={`flex min-w-0 flex-col p-6 sm:p-8 ${index > 0 ? "border-t border-grey-400 lg:border-t-0 lg:border-l" : ""}`}
        >
          <h3 className="display-3">{item.name}</h3>
          <p className="mt-1 text-grey-700">
            <Keep>{item.suitedFor}</Keep>
          </p>
          <ul className="mt-5 mb-8 list-disc space-y-2 pl-5 marker:text-brand">
            {item.includes.map((line) => (
              <li key={line}>
                <Keep>{line}</Keep>
              </li>
            ))}
          </ul>
          <a
            href={offerHref(item.offerItem)}
            className="mt-auto flex min-h-12 flex-wrap items-center justify-between gap-x-3 rounded-md border-2 border-brand px-4 py-2 font-bold transition-colors duration-150 hover:bg-brand hover:text-paper"
          >
            <StartingPrice money={item.startingPrice} />
            {item.startingPrice ? (
              <span className="text-sm font-normal">{item.billing}</span>
            ) : null}
          </a>
        </li>
      ))}
    </ul>
  );
}
