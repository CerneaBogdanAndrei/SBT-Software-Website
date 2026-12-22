import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { brand } from "@/config/brand";

const root = path.resolve("src");
const files = readdirSync(root, { recursive: true, encoding: "utf8" })
  .map((file) => file.replaceAll("\\", "/"))
  .filter((file) => /\.(tsx?|mdx|css)$/.test(file) && statSync(path.join(root, file)).isFile());

const read = (file: string) => readFileSync(path.join(root, file), "utf8");

describe("source rules", () => {
  it("keeps the brand name inside brand.ts", () => {
    const forbidden = new RegExp(`\\b(${brand.shortName}|${brand.name})\\b`);
    const offenders = files.filter(
      (file) => file !== "config/brand.ts" && forbidden.test(read(file)),
    );
    expect(offenders).toEqual([]);
  });

  it("never uses cedilla characters", () => {
    const offenders = files.filter((file) => /[\u015E\u015F\u0162\u0163]/.test(read(file)));
    expect(offenders).toEqual([]);
  });

  it("keeps design tokens equal to the brand colors", () => {
    const css = read("app/globals.css").toLowerCase();
    expect(css).toContain(`--color-accent: ${brand.colors.accent.toLowerCase()}`);
    expect(css).toContain(`--color-ink: ${brand.colors.ink.toLowerCase()}`);
    expect(css).toContain(`--color-paper: ${brand.colors.paper.toLowerCase()}`);
  });

  it("makes no ranking promises", () => {
    const offenders = files.filter(
      (file) => !file.startsWith("test/") && /locul (1|întâi) (în|pe) google/i.test(read(file)),
    );
    expect(offenders).toEqual([]);
  });
});
