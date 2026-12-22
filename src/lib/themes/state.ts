import { z } from "zod";
import { defaultThemeKey, findSiteTheme, siteThemes, siteThemeKeys } from "@/config/themes";

export type ThemeOptions = Record<string, boolean>;
export type ThemeState = { active: string; options: Record<string, ThemeOptions> };

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function optionsFor(key: string, saved: unknown): ThemeOptions {
  const stored = isRecord(saved) ? saved : {};
  return Object.fromEntries(
    (findSiteTheme(key)?.options ?? []).map((option) => {
      const value = stored[option.key];
      return [option.key, typeof value === "boolean" ? value : option.default];
    }),
  );
}

export function normalizeTheme(content: unknown): ThemeState {
  const source = isRecord(content) ? content : {};
  const saved = isRecord(source.options) ? source.options : {};
  return {
    active: findSiteTheme(source.active)?.key ?? defaultThemeKey,
    options: Object.fromEntries(siteThemeKeys.map((key) => [key, optionsFor(key, saved[key])])),
  };
}

const optionsSchema = z
  .object(
    Object.fromEntries(
      siteThemes.map((theme) => [
        theme.key,
        z
          .object(Object.fromEntries(theme.options.map((option) => [option.key, z.boolean()])))
          .partial()
          .strict(),
      ]),
    ),
  )
  .partial()
  .strict();

export const themeUpdateSchema = z
  .object({ active: z.enum(siteThemeKeys).optional(), options: optionsSchema.optional() })
  .strict()
  .refine((value) => value.active !== undefined || value.options !== undefined);

export type ThemeUpdate = z.infer<typeof themeUpdateSchema>;

export function applyThemeUpdate(content: unknown, update: ThemeUpdate): ThemeState {
  const current = normalizeTheme(content);
  const options = { ...current.options };
  for (const [key, values] of Object.entries(update.options ?? {})) {
    options[key] = { ...options[key], ...(values as ThemeOptions) };
  }
  return { active: update.active ?? current.active, options };
}
