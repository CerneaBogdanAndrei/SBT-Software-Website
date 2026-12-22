import { readFileSync } from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const { firstLoadKilobytes } = JSON.parse(readFileSync("performance-budget.json", "utf8")) as {
  firstLoadKilobytes: number;
};
const routes = [
  "index",
  "creare-site-galati",
  "service-calculatoare-galati",
  "contact",
  "cere-oferta",
];
let failed = false;

for (const route of routes) {
  const html = readFileSync(path.join(".next/server/app", `${route}.html`), "utf8");
  const scripts = new Set(
    [...html.matchAll(/<script(?![^>]*noModule)[^>]*\bsrc="\/_next\/([^"?]+)/g)].map(
      (match) => match[1] ?? "",
    ),
  );
  const bytes = [...scripts].reduce(
    (total, file) => total + gzipSync(readFileSync(path.join(".next", file))).byteLength,
    0,
  );
  const kilobytes = Math.round((bytes / 1024) * 10) / 10;
  const within = kilobytes <= firstLoadKilobytes;
  failed ||= !within;
  console.log(
    `${within ? "ok  " : "FAIL"} /${route}: ${kilobytes} KB gzip (budget ${firstLoadKilobytes} KB)`,
  );
}

if (failed) process.exitCode = 1;
