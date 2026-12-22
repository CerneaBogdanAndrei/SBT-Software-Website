import type { IncomingHttpHeaders } from "node:http";
import { load } from "cheerio";
import type { Check, CheckId, CheckStatus } from "./report";

type PageFacts = {
  html: string;
  finalUrl: URL;
  headers: IncomingHttpHeaders;
  responseMs: number;
  hasSitemap: boolean;
  robotsAllowGoogle: boolean;
};

const headerText = (value: string | string[] | undefined) =>
  Array.isArray(value) ? value.join(",") : (value ?? "");

function lengthStatus(length: number, minimum: number, maximum: number): CheckStatus {
  if (length === 0) return "fail";
  return length >= minimum && length <= maximum ? "pass" : "warn";
}

function isValidJson(text: string): boolean {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

export function analyzeHtml(facts: PageFacts): Check[] {
  const $ = load(facts.html);
  const meta = (name: string) =>
    $("meta")
      .filter((_, element) => $(element).attr("name")?.toLowerCase() === name)
      .map((_, element) => $(element).attr("content") ?? "")
      .get()
      .join(",");

  const titleLength = $("head > title").first().text().trim().length;
  const descriptionLength = meta("description").trim().length;
  const mainHeadings = $("h1").length;
  const robots = `${meta("robots")},${meta("googlebot")},${headerText(facts.headers["x-robots-tag"])}`;
  const blocked = /noindex|\bnone\b/i.test(robots) || !facts.robotsAllowGoogle;
  const jsonLd = $('script[type="application/ld+json"]')
    .map((_, element) => $(element).text())
    .get();
  const microdata = $("[itemscope]").length > 0;

  const headings: CheckStatus = mainHeadings === 1 ? "pass" : mainHeadings === 0 ? "fail" : "warn";
  const structuredData: CheckStatus = jsonLd.some((text) => !isValidJson(text))
    ? "fail"
    : jsonLd.length > 0 || microdata
      ? "pass"
      : "warn";
  const speed: CheckStatus =
    facts.responseMs <= 800 ? "pass" : facts.responseMs <= 1800 ? "warn" : "fail";

  const result = (id: CheckId, status: CheckStatus, value?: number): Check => ({
    id,
    status,
    ...(value === undefined ? {} : { value }),
  });

  return [
    result("https", facts.finalUrl.protocol === "https:" ? "pass" : "fail"),
    result("indexable", blocked ? "fail" : "pass"),
    result("viewport", /width\s*=\s*device-width/i.test(meta("viewport")) ? "pass" : "fail"),
    result("title", lengthStatus(titleLength, 15, 70), titleLength),
    result("description", lengthStatus(descriptionLength, 60, 170), descriptionLength),
    result("headings", headings, mainHeadings),
    result("speed", speed, facts.responseMs),
    result("sitemap", facts.hasSitemap ? "pass" : "warn"),
    result("structuredData", structuredData),
  ];
}
