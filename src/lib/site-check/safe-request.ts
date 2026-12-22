import { lookup } from "node:dns/promises";
import http, { type IncomingHttpHeaders, type IncomingMessage } from "node:http";
import https from "node:https";
import type { LookupFunction } from "node:net";
import type { Readable } from "node:stream";
import { createBrotliDecompress, createUnzip } from "node:zlib";
import ipaddr from "ipaddr.js";
import { brand, siteUrl } from "@/config/brand";

export type SiteCheckErrorCode =
  | "not-allowed"
  | "not-found"
  | "unreachable"
  | "certificate"
  | "timeout"
  | "too-large"
  | "too-many-redirects"
  | "not-html"
  | "http-error"
  | "robots-disallowed"
  | "busy";

export class SiteCheckError extends Error {
  constructor(readonly code: SiteCheckErrorCode) {
    super(code);
  }
}

export type ResolvedAddress = { address: string; family: 4 | 6 };

export type Network = {
  resolve: (hostname: string) => Promise<ResolvedAddress[]>;
  connect?: (address: ResolvedAddress) => ResolvedAddress & { port: number };
};

export const robotName = `${brand.shortName.replace(/[^A-Za-z0-9]/g, "")}SiteCheck`;
const userAgent = `Mozilla/5.0 (compatible; ${robotName}/1.0; +${siteUrl}/verificare-site)`;

const blockedSuffixes = [
  ".localhost",
  ".local",
  ".internal",
  ".intranet",
  ".lan",
  ".home.arpa",
  ".test",
];

export const systemNetwork: Network = {
  async resolve(hostname) {
    const records = await lookup(hostname, { all: true, verbatim: true });
    return records.map(({ address, family }) => ({ address, family: family === 6 ? 6 : 4 }));
  },
};

export function isPublicAddress(address: string): boolean {
  return ipaddr.isValid(address) && ipaddr.parse(address).range() === "unicast";
}

function hostWithoutBrackets(url: URL): string {
  return url.hostname.replace(/^\[|\]$/g, "");
}

function assertAllowed(url: URL): void {
  const host = hostWithoutBrackets(url).toLowerCase().replace(/\.$/, "");
  const literal = ipaddr.isValid(host);
  const allowed =
    (url.protocol === "http:" || url.protocol === "https:") &&
    (url.port === "" || url.port === "80" || url.port === "443") &&
    url.username === "" &&
    url.password === "" &&
    (literal
      ? isPublicAddress(host)
      : host.includes(".") && !blockedSuffixes.some((suffix) => host.endsWith(suffix)));
  if (!allowed) throw new SiteCheckError("not-allowed");
}

export function parseTarget(input: string, base?: URL): URL {
  const text = input.trim();
  if (text === "" || text.length > 2048) throw new SiteCheckError("not-allowed");
  const candidate = base || /^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`;
  if (!URL.canParse(candidate, base)) throw new SiteCheckError("not-allowed");
  const url = new URL(candidate, base);
  assertAllowed(url);
  url.hash = "";
  return url;
}

function untilAborted<Result>(task: Promise<Result>, signal: AbortSignal): Promise<Result> {
  return new Promise((resolve, reject) => {
    const abort = () => reject(new SiteCheckError("timeout"));
    if (signal.aborted) return abort();
    signal.addEventListener("abort", abort, { once: true });
    task.then(resolve, reject).finally(() => signal.removeEventListener("abort", abort));
  });
}

async function resolvePublicAddress(
  url: URL,
  network: Network,
  signal: AbortSignal,
): Promise<ResolvedAddress> {
  const host = hostWithoutBrackets(url);
  if (ipaddr.isValid(host)) {
    if (!isPublicAddress(host)) throw new SiteCheckError("not-allowed");
    return { address: host, family: ipaddr.parse(host).kind() === "ipv6" ? 6 : 4 };
  }
  const records = await untilAborted(
    network.resolve(host).catch(() => {
      throw new SiteCheckError("not-found");
    }),
    signal,
  );
  if (records.some((record) => !isPublicAddress(record.address))) {
    throw new SiteCheckError("not-allowed");
  }
  const chosen = records.find((record) => record.family === 4) ?? records[0];
  if (!chosen) throw new SiteCheckError("not-found");
  return chosen;
}

function toCheckError(error: unknown, signal: AbortSignal): SiteCheckError {
  if (error instanceof SiteCheckError) return error;
  if (signal.aborted) return new SiteCheckError("timeout");
  const code = error instanceof Error && "code" in error ? String(error.code) : "";
  return /CERT|SELF_SIGNED|UNABLE_TO|ALTNAME/.test(code)
    ? new SiteCheckError("certificate")
    : new SiteCheckError("unreachable");
}

function decoded(response: IncomingMessage): Readable {
  const encoding = response.headers["content-encoding"]?.toLowerCase();
  if (!encoding || encoding === "identity") return response;
  const decoder = encoding === "br" ? createBrotliDecompress() : createUnzip();
  response.on("error", (error) => decoder.destroy(error));
  return response.pipe(decoder);
}

async function readLimited(response: IncomingMessage, maxBytes: number): Promise<string> {
  let received = 0;
  response.on("data", (chunk: Buffer) => {
    received += chunk.byteLength;
    if (received > maxBytes) response.destroy(new SiteCheckError("too-large"));
  });
  const chunks: Buffer[] = [];
  let expanded = 0;
  for await (const chunk of decoded(response) as AsyncIterable<Buffer>) {
    expanded += chunk.byteLength;
    if (expanded > maxBytes) {
      response.destroy();
      throw new SiteCheckError("too-large");
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString("utf8");
}

export type SafeResponse = {
  status: number;
  headers: IncomingHttpHeaders;
  body: string;
  responseMs: number;
};

export async function requestOnce(
  url: URL,
  options: { signal: AbortSignal; maxBytes: number; network?: Network },
): Promise<SafeResponse> {
  const { signal, maxBytes, network = systemNetwork } = options;
  assertAllowed(url);
  const address = await resolvePublicAddress(url, network, signal);
  const target = network.connect?.(address);
  const pinned = target ?? address;
  const pinnedLookup: LookupFunction = (_hostname, lookupOptions, callback) => {
    if (lookupOptions.all) callback(null, [pinned]);
    else callback(null, pinned.address, pinned.family);
  };
  const started = performance.now();
  let request: http.ClientRequest | undefined;
  try {
    const response = await new Promise<IncomingMessage>((resolve, reject) => {
      request = (url.protocol === "https:" ? https : http).request(
        url,
        {
          agent: false,
          lookup: pinnedLookup,
          port: target?.port ?? (url.port || undefined),
          signal,
          maxHeaderSize: 32 * 1024,
          headers: {
            "user-agent": userAgent,
            accept: "text/html,text/plain,application/xml;q=0.8",
            "accept-encoding": "gzip, br",
            "accept-language": "ro,en;q=0.7",
          },
        },
        resolve,
      );
      request.on("error", reject);
      request.end();
    });
    const responseMs = Math.round(performance.now() - started);
    const status = response.statusCode ?? 0;
    const redirect = status >= 300 && status < 400;
    const body = redirect ? "" : await readLimited(response, maxBytes);
    return { status, headers: response.headers, body, responseMs };
  } catch (error) {
    throw toCheckError(error, signal);
  } finally {
    request?.destroy();
  }
}
