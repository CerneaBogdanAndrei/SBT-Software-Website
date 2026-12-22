import { createHash } from "node:crypto";
import { cpSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const nextDirectory = path.resolve(".next");
const appOutput = path.join(nextDirectory, "server/app");
const standalone = path.join(nextDirectory, "standalone");

const inlineScript =
  /<script(?![^>]*\bsrc=)(?![^>]*application\/ld\+json)[^>]*>([\s\S]*?)<\/script>/g;

function hashesIn(html: string): string[] {
  const hashes = [...html.matchAll(inlineScript)].map(
    (match) =>
      `sha256-${createHash("sha256")
        .update(match[1] ?? "")
        .digest("base64")}`,
  );
  return [...new Set(hashes)];
}

const hashes: Record<string, string[]> = {};
for (const file of readdirSync(appOutput, { recursive: true, encoding: "utf8" })) {
  if (!file.endsWith(".html")) continue;
  const route = `/${file.replaceAll("\\", "/").replace(/\.html$/, "")}`;
  const html = readFileSync(path.join(appOutput, file), "utf8");
  hashes[route === "/index" ? "/" : route] = hashesIn(html);
}

if (!hashes["/"] || !hashes["/_not-found"]) throw new Error("Prerendered pages were not found");

const output = JSON.stringify(hashes);
const buildInfo = JSON.stringify({ fixtures: process.env.SITE_FIXTURES === "1" });
writeFileSync(path.join(nextDirectory, "csp-hashes.json"), output);

if (existsSync(standalone)) {
  writeFileSync(path.join(standalone, "csp-hashes.json"), output);
  writeFileSync(path.join(standalone, "build-info.json"), buildInfo);
  cpSync(path.join(nextDirectory, "static"), path.join(standalone, ".next/static"), {
    recursive: true,
  });
  if (existsSync("public")) cpSync("public", path.join(standalone, "public"), { recursive: true });
}

console.log(`CSP hashes written for ${Object.keys(hashes).length} pages`);
