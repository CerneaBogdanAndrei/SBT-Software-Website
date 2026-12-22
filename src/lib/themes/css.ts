import { findSiteTheme, type SiteTheme, type ThemeColors } from "@/config/themes";
import type { ThemeState } from "./state";

const root = "html:not(:has(.admin-shell))";
const lightRoot = `${root}:not([data-mode=dark])`;

const accentSurfaces = [
  ".bg-accent",
  ".hover\\:bg-accent:hover",
  ".text-link:hover",
  ".prose-site a:not([class]):hover",
];

const responsiveSurfaces = [
  { width: "48rem", selector: ".md\\:bg-accent" },
  { width: "64rem", selector: ".lg\\:bg-accent" },
];

function rule(selectors: string[], declarations: Record<string, string>, scope = root): string {
  const body = Object.entries(declarations)
    .map(([name, value]) => `${name}:${value}`)
    .join(";");
  return `${selectors.map((selector) => `${scope} ${selector}`.trim()).join(",")}{${body}}`;
}

function colorRules(colors: ThemeColors): string {
  const lightRule = (selectors: string[], declarations: Record<string, string>) =>
    rule(selectors, declarations, lightRoot);
  const onAccent = {
    "--color-ink": colors.onAccent,
    "--color-ink-soft": colors.onAccent,
    "--color-brand": colors.onAccent,
    "--color-brand-deep": colors.onAccent,
    "--color-paper": colors.paperOnAccent,
    "--color-grey-700": colors.onAccent,
    color: colors.onAccent,
  };
  const dark = [".bg-ink", ".on-ink"];
  const within = (outer: string[], inner: string[]) =>
    outer.flatMap((parent) => inner.map((child) => `${parent} ${child}`));
  return [
    lightRule([""], {
      "--color-accent": colors.accent,
      "--color-accent-deep": colors.accentDeep,
      "--color-ink": colors.ink,
      "--color-ink-soft": colors.inkSoft,
      "--color-brand": colors.ink,
      "--color-brand-deep": colors.inkSoft,
    }),
    lightRule(["::selection"], { background: colors.ink, color: "#FFFFFF" }),
    lightRule(accentSurfaces, onAccent),
    ...responsiveSurfaces.map(
      ({ width, selector }) => `@media (min-width:${width}){${lightRule([selector], onAccent)}}`,
    ),
    lightRule(dark, {
      "--color-accent": colors.accentOnInk,
      "--color-accent-deep": colors.accentOnInkDeep,
    }),
    lightRule(within(dark, accentSurfaces), {
      "--color-ink": colors.ink,
      "--color-ink-soft": colors.inkSoft,
      "--color-brand": colors.ink,
      "--color-brand-deep": colors.inkSoft,
      "--color-paper": "#FFFFFF",
      color: colors.ink,
    }),
    lightRule(within(accentSurfaces, [".bg-ink"]), {
      "--color-accent": colors.accent,
      "--color-accent-deep": colors.accentDeep,
    }),
    lightRule([".bg-accent:focus-visible"], { "outline-color": colors.ink }),
    lightRule(within(dark, [".bg-accent:focus-visible"]), { "outline-color": colors.accentOnInk }),
  ].join("\n");
}

function garlandRule(theme: SiteTheme): string {
  const stripe = 24;
  const stops = theme.garland
    .map((color, index) => `${color} ${index * stripe}px ${(index + 1) * stripe}px`)
    .join(",");
  return [
    rule([".site-footer"], { position: "relative" }),
    rule([".site-header::before", ".site-footer::before"], {
      content: '""',
      position: "absolute",
      inset: "0 0 auto",
      height: "5px",
      background: `repeating-linear-gradient(115deg,${stops})`,
      "pointer-events": "none",
    }),
  ].join("\n");
}

function motifRule(motif: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${motif}</svg>`;
  return [
    rule([".page-hero"], { position: "relative" }),
    `@media (min-width:80rem){${rule([".page-hero::after"], {
      content: '""',
      position: "absolute",
      top: "1.5rem",
      right: "max(2.5rem,calc((100vw - 80rem)/2 + 2.5rem))",
      width: "7rem",
      height: "7rem",
      background: `url("data:image/svg+xml,${encodeURIComponent(svg)}") center/contain no-repeat`,
      "pointer-events": "none",
    })}}`,
    `@media (min-width:100rem){${rule([".page-hero::after"], {
      right: "1.5rem",
      width: "10rem",
      height: "10rem",
    })}}`,
  ].join("\n");
}

export function themeCss({ active, options }: ThemeState): string {
  const theme = findSiteTheme(active);
  if (!theme?.colors) return "";
  const effect = theme.options.find((option) => options[active]?.[option.key]);
  return [
    colorRules(theme.colors),
    garlandRule(theme),
    ...(theme.motif ? [motifRule(theme.motif)] : []),
    rule([""], {
      "--site-effect": effect?.effect ?? "none",
      "--site-effect-colors": effect?.colors.join(" ") ?? "none",
    }),
  ].join("\n");
}
