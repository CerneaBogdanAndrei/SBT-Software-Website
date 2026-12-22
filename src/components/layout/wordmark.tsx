import { brand } from "@/config/brand";

export function Wordmark({ inverted = false }: { inverted?: boolean }) {
  const remainder = brand.name.startsWith(brand.shortName)
    ? brand.name.slice(brand.shortName.length).trim()
    : "";
  return (
    <span className="inline-flex items-stretch text-lg leading-none font-extrabold [font-stretch:115%]">
      <span
        className={`flex items-center px-2.5 py-2 ${inverted ? "bg-accent text-ink" : "bg-ink text-accent"}`}
      >
        {remainder ? `${brand.shortName} ` : brand.name}
      </span>
      {remainder ? (
        <span
          className={`flex items-center border-2 border-l-0 px-2.5 ${inverted ? "border-accent" : "border-ink"}`}
        >
          {remainder}
        </span>
      ) : null}
    </span>
  );
}
