import { brand } from "@/config/brand";

export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-1 font-display text-2xl leading-none font-bold tracking-tight whitespace-nowrap text-ink">
      {brand.name}
      <span aria-hidden="true" className="h-[1.05em] w-1 bg-pink" />
    </span>
  );
}
