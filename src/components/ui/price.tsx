import { formatMoney, missingPriceLabel, type Money, type PricePackage } from "@/config/pricing";
import { offerHref } from "@/lib/quote-link";
import { Icon } from "./icon";

export function StartingPrice({ money }: { money: Money | null }) {
  return money ? <>de la {formatMoney(money)}</> : <>{missingPriceLabel}</>;
}

export function PriceTable({ packages }: { packages: PricePackage[] }) {
  return (
    <ul className="grid border-2 border-ink lg:grid-cols-3">
      {packages.map((item, index) => (
        <li
          key={item.id}
          className={`flex flex-col p-6 sm:p-8 ${index > 0 ? "border-t-2 border-ink lg:border-t-0 lg:border-l-2" : ""}`}
        >
          <h3 className="display-3">{item.name}</h3>
          <p className="mt-2 text-grey-700">{item.suitedFor}</p>
          <ul className="mt-6 mb-8 space-y-2.5">
            {item.includes.map((line) => (
              <li key={line} className="flex gap-3">
                <span aria-hidden="true" className="mt-2.5 h-[3px] w-4 shrink-0 bg-ink" />
                {line}
              </li>
            ))}
          </ul>
          <a
            href={offerHref(item.offerItem)}
            className="group mt-auto flex min-h-14 items-center justify-between gap-3 border-t-2 border-ink pt-4 font-bold"
          >
            <span>
              <span className="text-xl">
                <StartingPrice money={item.startingPrice} />
              </span>
              {item.startingPrice ? (
                <span className="block text-sm font-normal text-grey-700">{item.billing}</span>
              ) : null}
            </span>
            <span className="grid size-11 place-items-center bg-accent transition-transform duration-200 ease-sign group-hover:translate-x-1">
              <Icon name="arrow" />
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
