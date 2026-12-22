import type { ReactNode } from "react";

export function DemoWindow({
  title,
  label,
  children,
  className = "",
}: {
  title: string;
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <figure
      aria-label={label}
      className={`demo min-w-0 overflow-hidden rounded-lg border border-ink/20 bg-paper text-ink shadow-window ${className}`}
    >
      <figcaption className="flex items-center justify-between gap-3 bg-pine px-4 py-2.5 text-paper">
        <span className="font-semibold">{title}</span>
        <ExampleTag />
      </figcaption>
      {children}
    </figure>
  );
}

export function ExampleTag() {
  return (
    <span className="rounded-sm bg-pink px-2 py-0.5 text-sm font-semibold text-pine">Exemplu</span>
  );
}
