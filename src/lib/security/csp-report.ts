import { z } from "zod";

const reportSchema = z.object({
  "csp-report": z.object({
    "effective-directive": z.string().max(200).optional(),
    "violated-directive": z.string().max(200).optional(),
    "blocked-uri": z.string().max(4096).optional(),
  }),
});

const keywords = new Set(["inline", "eval", "data", "blob", "wasm-eval", "trusted-types-sink"]);

function blockedSource(uri: string | undefined): string {
  if (!uri) return "unknown";
  if (keywords.has(uri)) return uri;
  if (!URL.canParse(uri)) return "unknown";
  const { protocol, origin } = new URL(uri);
  return (protocol === "https:" || protocol === "http:" ? origin : protocol).slice(0, 100);
}

export function readCspReport(body: unknown): { directive: string; blocked: string } | null {
  const parsed = reportSchema.safeParse(body);
  if (!parsed.success) return null;
  const report = parsed.data["csp-report"];
  const directive = (report["effective-directive"] ?? report["violated-directive"] ?? "").split(
    " ",
  )[0];
  if (!directive || !/^[a-z-]{3,40}$/.test(directive)) return null;
  return { directive, blocked: blockedSource(report["blocked-uri"]) };
}

export function createBurstGate(limit: number, windowMs: number) {
  let start = 0;
  let used = 0;
  return (now = Date.now()): boolean => {
    if (now - start >= windowMs) {
      start = now;
      used = 0;
    }
    used += 1;
    return used <= limit;
  };
}
