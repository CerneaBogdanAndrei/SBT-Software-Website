import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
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
    expect(css).toContain(`--color-brand: ${brand.colors.brand.toLowerCase()}`);
    expect(css).toContain(`--color-pink: ${brand.colors.mark.toLowerCase()}`);
    expect(css).toContain(`--color-ink: ${brand.colors.ink.toLowerCase()}`);
    expect(css).toContain(`--color-paper: ${brand.colors.paper.toLowerCase()}`);
  });

  it("never brings back the first visual identity", () => {
    const old = /ffce1f|#141414|archivo|font-stretch|space.grotesk/i;
    const offenders = files.filter((file) => !file.startsWith("test/") && old.test(read(file)));
    expect(offenders).toEqual([]);
  });

  it("makes no ranking promises", () => {
    const offenders = files.filter(
      (file) => !file.startsWith("test/") && /locul (1|întâi) (în|pe) google/i.test(read(file)),
    );
    expect(offenders).toEqual([]);
  });

  it("keeps secrets out of tracked files", () => {
    const patterns = [
      /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
      /\bAKIA[0-9A-Z]{16}\b/,
      /\bgh[pousr]_[A-Za-z0-9]{36}/,
      /\bgithub_pat_[A-Za-z0-9_]{40}/,
      /\bsk-[A-Za-z0-9_-]{32}/,
      /\bxox[abprs]-[A-Za-z0-9-]{20}/,
      /\b0x4AAAAA[A-Za-z0-9_-]{20}/,
      /smtps?:\/\/[^\s:@/"']+:[^\s@/"'$]+@/,
    ];
    const tracked = execFileSync("git", ["ls-files", "-co", "--exclude-standard"], {
      encoding: "utf8",
    });
    const names = tracked.split("\n").filter((name) => name && existsSync(name));
    const offenders = names.filter((name) => {
      const text = readFileSync(name, "latin1");
      return patterns.some((pattern) => pattern.test(text));
    });
    expect(offenders).toEqual([]);
    expect(names.filter((name) => /(^|\/)\.env(\.|$)(?!example)/.test(name))).toEqual([]);
  });
});
