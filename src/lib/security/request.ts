import ipaddr from "ipaddr.js";
import { siteUrl } from "@/config/brand";
import type { Env } from "@/lib/env";

const isPlainAddress = (text: string) =>
  ipaddr.IPv4.isValidFourPartDecimal(text) || ipaddr.IPv6.isValid(text);

function networkOf(address: string): string {
  const parsed = ipaddr.process(address);
  if (!(parsed instanceof ipaddr.IPv6)) return parsed.toString();
  const prefix = parsed.parts.slice(0, 4).map((part) => part.toString(16));
  return `${prefix.join(":")}::/64`;
}

export function clientAddress(headers: Headers, trustedHops: number): string {
  if (trustedHops === 0) return "direct";
  const chain = (headers.get("x-forwarded-for") ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
  const candidate = chain[chain.length - trustedHops];
  return candidate && isPlainAddress(candidate) ? networkOf(candidate) : "unknown";
}

export function allowedOrigins(env: Pick<Env, "ALLOWED_ORIGINS">): Set<string> {
  const allowed = new Set([new URL(siteUrl).origin]);
  for (const extra of env.ALLOWED_ORIGINS?.split(",") ?? []) {
    if (URL.canParse(extra.trim())) allowed.add(new URL(extra.trim()).origin);
  }
  return allowed;
}

export function isAllowedOrigin(origin: string | null, env: Env): boolean {
  return origin !== null && allowedOrigins(env).has(origin);
}

export function isForeignFetch(headers: Headers): boolean {
  const site = headers.get("sec-fetch-site");
  return site !== null && site !== "same-origin" && site !== "none";
}

export const isJson = (request: Request) =>
  /^application\/json\s*(;|$)/i.test(request.headers.get("content-type") ?? "");

export class BodyTooLargeError extends Error {}

export async function readJsonBody(request: Request, maxBytes: number): Promise<unknown> {
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > maxBytes) throw new BodyTooLargeError();
  if (!request.body) return null;
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new BodyTooLargeError();
    }
    chunks.push(value);
  }
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8")) as unknown;
  } catch {
    return null;
  }
}
