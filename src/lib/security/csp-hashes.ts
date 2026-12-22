import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

export type ScriptHashes = Record<string, string[]>;

export const notFoundKey = "/_not-found";

let cached: ScriptHashes | null = null;

function load(): ScriptHashes {
  if (cached) return cached;
  const candidates = [
    path.join(process.cwd(), "csp-hashes.json"),
    path.join(process.cwd(), ".next", "csp-hashes.json"),
  ];
  const file = candidates.find((candidate) => existsSync(candidate));
  cached = file ? (JSON.parse(readFileSync(file, "utf8")) as ScriptHashes) : {};
  return cached;
}

export function scriptHashesFor(pathname: string): string[] {
  const hashes = load();
  const normalized = pathname.length > 1 ? pathname.replace(/\/$/, "") : pathname;
  return Object.hasOwn(hashes, normalized)
    ? (hashes[normalized] ?? [])
    : (hashes[notFoundKey] ?? []);
}
