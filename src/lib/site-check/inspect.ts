import robotsParser from "robots-parser";
import { analyzeHtml } from "./analyze";
import { choosePriorities, type SiteReport } from "./report";
import {
  parseTarget,
  requestOnce,
  robotName,
  SiteCheckError,
  systemNetwork,
  type Network,
  type SafeResponse,
} from "./safe-request";

const deadlineMs = 15_000;
const maxRedirects = 3;
const maxPageBytes = 2 * 1024 * 1024;
const maxRobotsBytes = 512 * 1024;

type Robots = ReturnType<typeof robotsParser>;

export async function inspectSite(
  input: string,
  options: { network?: Network } = {},
): Promise<SiteReport> {
  const network = options.network ?? systemNetwork;
  const signal = AbortSignal.timeout(deadlineMs);
  const robotsByOrigin = new Map<string, Robots>();

  const request = (url: URL, maxBytes: number) => requestOnce(url, { signal, maxBytes, network });

  async function followRedirects(
    start: URL,
    maxBytes: number,
    beforeRequest: (url: URL) => Promise<void> = async () => undefined,
  ): Promise<{ url: URL; response: SafeResponse }> {
    let url = start;
    for (let hop = 0; hop <= maxRedirects; hop += 1) {
      await beforeRequest(url);
      const response = await request(url, maxBytes);
      const location = response.headers.location;
      if (response.status < 300 || response.status >= 400 || !location) return { url, response };
      url = parseTarget(location, url);
    }
    throw new SiteCheckError("too-many-redirects");
  }

  async function robotsFor(url: URL): Promise<Robots> {
    const known = robotsByOrigin.get(url.origin);
    if (known) return known;
    const robotsUrl = new URL("/robots.txt", url.origin);
    let text = "";
    try {
      const { response } = await followRedirects(robotsUrl, maxRobotsBytes);
      if (response.status === 200) text = response.body;
    } catch (error) {
      const optional =
        error instanceof SiteCheckError &&
        (error.code === "too-large" || error.code === "too-many-redirects");
      if (!optional) throw error;
    }
    const robots = robotsParser(robotsUrl.toString(), text);
    robotsByOrigin.set(url.origin, robots);
    return robots;
  }

  async function assertRobotsAllow(url: URL): Promise<void> {
    if ((await robotsFor(url)).isAllowed(url.toString(), robotName) === false) {
      throw new SiteCheckError("robots-disallowed");
    }
  }

  async function hasSitemap(url: URL, robots: Robots): Promise<boolean> {
    if (robots.getSitemaps().length > 0) return true;
    try {
      const sitemapUrl = new URL("/sitemap.xml", url.origin);
      const { response } = await followRedirects(sitemapUrl, maxPageBytes);
      return response.status === 200 && /<(urlset|sitemapindex)[\s>]/.test(response.body);
    } catch (error) {
      return error instanceof SiteCheckError && error.code === "too-large";
    }
  }

  const { url, response } = await followRedirects(
    parseTarget(input),
    maxPageBytes,
    assertRobotsAllow,
  );
  if (response.status >= 400) throw new SiteCheckError("http-error");
  if (!/text\/html|application\/xhtml\+xml/i.test(response.headers["content-type"] ?? "")) {
    throw new SiteCheckError("not-html");
  }
  const robots = await robotsFor(url);
  const checks = await analyzeHtml({
    html: response.body,
    finalUrl: url,
    headers: response.headers,
    responseMs: response.responseMs,
    hasSitemap: await hasSitemap(url, robots),
    robotsAllowGoogle: robots.isAllowed(url.toString(), "Googlebot") !== false,
  });
  return { host: url.hostname, checks, priorities: choosePriorities(checks) };
}
