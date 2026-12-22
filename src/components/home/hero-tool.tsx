"use client";

import { useId, useState } from "react";
import { SitePreview, trades, type TradeId } from "./site-preview";

const defaultName = "Numele firmei tale";
const maxLength = 40;

export function HeroTool() {
  const id = useId();
  const [typed, setTyped] = useState(defaultName);
  const [trade, setTrade] = useState<TradeId>("auto");
  const name = typed.trim().slice(0, maxLength) || defaultName;
  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div className="needs-script order-last grid gap-4 sm:order-first sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div>
          <label htmlFor={id} className="mb-1.5 block font-semibold">
            Scrie numele firmei
          </label>
          <input
            id={id}
            type="text"
            value={typed}
            maxLength={maxLength}
            autoComplete="off"
            spellCheck={false}
            onFocus={(event) => event.target.select()}
            onChange={(event) => setTyped(event.target.value)}
            className="block min-h-12 w-full rounded-md border border-ink bg-paper px-3.5 text-base text-ink"
          />
        </div>
        <fieldset className="min-w-0">
          <legend className="mb-1.5 font-semibold">Alege domeniul</legend>
          <div className="grid grid-cols-2 gap-1.5 xl:grid-cols-4">
            {trades.map((item) => (
              <label
                key={item.id}
                className="grid min-h-12 cursor-pointer place-items-center rounded-md border border-ink bg-paper px-2 text-center text-sm leading-tight font-semibold text-ink transition-colors duration-150 has-checked:bg-brand has-checked:text-paper has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name={`${id}-domeniu`}
                  value={item.id}
                  checked={trade === item.id}
                  onChange={() => setTrade(item.id)}
                  className="sr-only"
                />
                {item.label}
              </label>
            ))}
          </div>
        </fieldset>
      </div>
      <SitePreview trade={trade} name={name} />
    </div>
  );
}
