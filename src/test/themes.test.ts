import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { siteThemes } from "@/config/themes";
import type { Database } from "@/db/client";
import { adminUsers, auditLogs } from "@/db/schema";
import { findSession, saveAdmin, signIn, signOut } from "@/lib/admin/accounts";
import { forgetTheme, loadTheme, rememberTheme } from "@/lib/themes/cache";
import { themeCss } from "@/lib/themes/css";
import { createParticle, moveParticle, particleCount } from "@/lib/themes/falling";
import { readTheme, saveTheme } from "@/lib/themes/repository";
import { normalizeTheme, themeUpdateSchema } from "@/lib/themes/state";

let db: Database;

beforeAll(async () => {
  const instance = drizzle(new PGlite());
  await migrate(instance, { migrationsFolder: "drizzle" });
  db = instance as unknown as Database;
});

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16) / 255);
  const [red = 0, green = 0, blue = 0] = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
}

function contrast(first: string, second: string): number {
  const [high = 0, low = 0] = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (high + 0.05) / (low + 0.05);
}

describe("theme registry", () => {
  it("has unique keys and a default theme without styles", () => {
    expect(new Set(siteThemes.map((theme) => theme.key)).size).toBe(siteThemes.length);
    expect(themeCss(normalizeTheme(null))).toBe("");
    expect(siteThemes.map((theme) => theme.key)).toEqual(
      expect.arrayContaining(["christmas", "new_year", "easter"]),
    );
  });

  it.each(siteThemes.filter((theme) => theme.colors))("$name keeps text readable", ({ colors }) => {
    if (!colors) return;
    const pairs: [string, string][] = [
      [colors.onAccent, colors.accent],
      [colors.onAccent, colors.accentDeep],
      [colors.paperOnAccent, colors.onAccent],
      [colors.ink, "#FFFFFF"],
      [colors.ink, "#F2F2F0"],
      [colors.inkSoft, "#FFFFFF"],
      [colors.accentOnInk, colors.ink],
      [colors.accentOnInkDeep, colors.ink],
      ["#DEDEDB", colors.ink],
    ];
    for (const [text, background] of pairs) {
      expect(contrast(text, background), `${text} on ${background}`).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("scopes every rule away from the admin page", () => {
    for (const theme of siteThemes.filter((item) => item.colors)) {
      const css = themeCss(normalizeTheme({ active: theme.key }));
      const selectors = [...css.matchAll(/([^{}]+)\{(?=[^{}]*\})/g)].map((match) => match[1] ?? "");
      expect(selectors.length).toBeGreaterThan(8);
      for (const selector of selectors) {
        for (const part of selector.split(",html").map((item, i) => (i ? `html${item}` : item))) {
          expect(part.trim()).toMatch(/^html:not\(:has\(\.admin-shell\)\)/);
        }
      }
    }
  });

  it("turns the effect off with its option", () => {
    expect(themeCss(normalizeTheme({ active: "christmas" }))).toContain("--site-effect:snow");
    const off = { active: "christmas", options: { christmas: { snowfall: false } } };
    expect(themeCss(normalizeTheme(off))).toContain("--site-effect:none");
  });
});

describe("saved theme", () => {
  it("falls back to the default for damaged data", () => {
    for (const value of [null, "x", [], { active: "nope" }, { active: 4, options: "x" }]) {
      expect(normalizeTheme(value).active).toBe("default");
    }
  });

  it.each([
    {},
    { active: "nope" },
    { active: "easter", extra: 1 },
    { options: { easter: { snowfall: true } } },
    { options: { christmas: { snowfall: "da" } } },
  ])("rejects %j", (value) => {
    expect(themeUpdateSchema.safeParse(value).success).toBe(false);
  });

  it("saves, keeps other options and writes the audit log", async () => {
    await saveAdmin(db, "Audit@Example.com", "parola-de-test-1");
    const [admin] = await db.select().from(adminUsers);
    const id = admin?.id ?? "";
    await saveTheme(db, id, { options: { christmas: { snowfall: false } } });
    await saveTheme(db, id, { active: "easter" });
    const saved = await readTheme(db);
    expect(saved.active).toBe("easter");
    expect(saved.options.christmas).toEqual({ snowfall: false });
    expect(saved.updatedAt).toBeInstanceOf(Date);
    const log = await db.select().from(auditLogs);
    expect(log.at(-1)).toMatchObject({ adminId: id, action: "site_theme: default -> easter" });
  });
});

describe("theme cache", () => {
  beforeEach(() => forgetTheme());
  const easter = normalizeTheme({ active: "easter" });

  it("reads once and serves the stored value", async () => {
    const read = vi.fn(async () => easter);
    await Promise.all([loadTheme(read, vi.fn()), loadTheme(read, vi.fn())]);
    expect((await loadTheme(read, vi.fn())).active).toBe("easter");
    expect(read).toHaveBeenCalledTimes(1);
  });

  it("uses the default theme when the database fails or hangs", async () => {
    const onError = vi.fn();
    const failing = async () => Promise.reject(new Error("down"));
    expect((await loadTheme(failing, onError)).active).toBe("default");
    expect(onError).toHaveBeenCalledTimes(1);
    forgetTheme();
    const hanging = () => new Promise<never>(() => undefined);
    expect((await loadTheme(hanging, vi.fn())).active).toBe("default");
  });

  it("does not replace a saved theme with an older read", async () => {
    let finish: (value: typeof easter) => void = () => undefined;
    const slow = loadTheme(() => new Promise((resolve) => (finish = resolve)), vi.fn());
    rememberTheme(normalizeTheme({ active: "christmas" }));
    finish(easter);
    expect((await slow).active).toBe("christmas");
    expect((await loadTheme(async () => easter, vi.fn())).active).toBe("christmas");
  });
});

describe("admin accounts", () => {
  const email = "echipa@example.com";

  it("signs in, expires and signs out", async () => {
    await saveAdmin(db, email, "parola-de-test-2");
    expect(await signIn(db, email, "gresit")).toBeNull();
    expect(await signIn(db, "necunoscut@example.com", "parola-de-test-2")).toBeNull();
    const session = await signIn(db, " Echipa@example.com ", "parola-de-test-2");
    expect((await findSession(db, session?.token))?.email).toBe(email);
    const later = new Date(Date.now() + 13 * 3_600_000);
    expect(await findSession(db, session?.token, later)).toBeNull();
    await signOut(db, session?.token);
    expect(await findSession(db, session?.token)).toBeNull();
    expect(await findSession(db, undefined)).toBeNull();
  });

  it("closes old sessions when the password changes", async () => {
    const session = await signIn(db, email, "parola-de-test-2");
    await saveAdmin(db, email, "parola-de-test-3");
    expect(await findSession(db, session?.token)).toBeNull();
    expect(await signIn(db, email, "parola-de-test-2")).toBeNull();
  });
});

describe("falling effect", () => {
  it("draws fewer particles on phones and brings them back from the top", () => {
    expect(particleCount(360)).toBeLessThan(particleCount(1440));
    const low = { ...createParticle(300, 600, ["#FFFFFF"]), y: 700 };
    expect(moveParticle(low, 1, 300, 600, ["#FFFFFF"]).y).toBeLessThan(0);
  });
});
