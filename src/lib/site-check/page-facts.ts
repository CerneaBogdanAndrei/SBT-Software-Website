import { Parser } from "htmlparser2";
import { SiteCheckError } from "./safe-request";

const maxDepth = 400;
const maxElements = 100_000;
const maxText = 100_000;
const chunkSize = 64 * 1024;
const allowedCpuMs = 1000;

export type PageFacts = {
  title: string;
  mainHeadings: number;
  meta: (name: string) => string;
  jsonLd: string[];
  microdata: boolean;
};

export async function readPageFacts(html: string): Promise<PageFacts> {
  const metas = new Map<string, string[]>();
  const jsonLd: string[] = [];
  let title: string | null = null;
  let mainHeadings = 0;
  let microdata = false;
  let depth = 0;
  let elements = 0;
  let vectorDepth = 0;
  let collecting: "title" | "jsonLd" | null = null;
  let collected = "";

  const parser = new Parser({
    onopentag(name, attributes) {
      depth += 1;
      elements += 1;
      if (depth > maxDepth || elements > maxElements) throw new SiteCheckError("too-large");
      if ("itemscope" in attributes) microdata = true;
      if (name === "svg" || name === "math") vectorDepth += 1;
      if (name === "h1") mainHeadings += 1;
      if (name === "meta" && attributes.name) {
        const key = attributes.name.toLowerCase();
        metas.set(key, [...(metas.get(key) ?? []).slice(0, 9), attributes.content ?? ""]);
      }
      if (name === "title" && title === null && vectorDepth === 0) collecting = "title";
      if (name === "script" && attributes.type?.toLowerCase() === "application/ld+json") {
        collecting = "jsonLd";
      }
      collected = "";
    },
    ontext(text) {
      if (!collecting) return;
      collected += text;
      if (collected.length > maxText && collecting === "title") {
        throw new SiteCheckError("too-large");
      }
    },
    onclosetag(name) {
      depth -= 1;
      if (name === "svg" || name === "math") vectorDepth -= 1;
      if (collecting === "title" && name === "title") title = collected;
      if (collecting === "jsonLd" && name === "script") jsonLd.push(collected);
      if (name === "title" || name === "script") collecting = null;
    },
  });

  let spent = 0;
  for (let start = 0; start < html.length; start += chunkSize) {
    const began = performance.now();
    parser.write(html.slice(start, start + chunkSize));
    spent += performance.now() - began;
    if (spent > allowedCpuMs) throw new SiteCheckError("too-large");
    await new Promise((resume) => setImmediate(resume));
  }
  parser.end();

  return {
    title: title ?? "",
    mainHeadings,
    meta: (name) => (metas.get(name) ?? []).join(","),
    jsonLd,
    microdata,
  };
}
