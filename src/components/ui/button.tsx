import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export type ButtonTone = "accent" | "ink" | "outline" | "outline-light";

const tones: Record<ButtonTone, string> = {
  accent: "border-accent bg-accent text-ink hover:border-accent-deep hover:bg-accent-deep",
  ink: "border-brand bg-brand text-paper hover:border-brand-deep hover:bg-brand-deep",
  outline: "border-brand bg-transparent text-ink hover:bg-brand hover:text-paper",
  "outline-light": "border-paper bg-transparent text-paper hover:bg-paper hover:text-ink",
};

export function buttonClass(tone: ButtonTone = "ink", extra = ""): string {
  return `inline-flex min-h-12 items-center justify-center gap-2.5 rounded-md border-2 px-5 py-2.5 text-center leading-tight font-bold transition-colors duration-150 ease-sign disabled:cursor-not-allowed disabled:border-grey-200 disabled:bg-grey-200 disabled:text-grey-700 aria-busy:cursor-progress ${tones[tone]} ${extra}`;
}

type ButtonProps = ComponentProps<"button"> & { tone?: ButtonTone; loading?: boolean };

export function Button({
  tone = "ink",
  loading = false,
  className = "",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      aria-busy={loading || undefined}
      className={buttonClass(tone, className)}
      {...props}
    />
  );
}

export function ButtonLink({
  href,
  tone = "ink",
  className = "",
  children,
}: {
  href: string;
  tone?: ButtonTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link href={href} className={buttonClass(tone, className)}>
      {children}
    </Link>
  );
}
