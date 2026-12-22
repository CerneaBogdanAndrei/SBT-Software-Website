import { randomBytes } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { drizzle } from "drizzle-orm/postgres-js";
import type { Database } from "../src/db/client";
import * as schema from "../src/db/schema";
import { saveAdmin } from "../src/lib/admin/accounts";
import { totpCode, totpStep } from "../src/lib/admin/totp";
import { randomAddress, sql } from "./support";

const origin = "http://localhost:3000";
const email = `securitate-${randomBytes(4).toString("hex")}@example.com`;
const password = randomBytes(18).toString("base64url");

const passwordField = (page: Page) => page.getByLabel("Parolă", { exact: true });

async function signIn(page: Page, secret = password) {
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": randomAddress() });
  await page.goto("/admin?tab=securitate");
  await page.getByLabel("Email").fill(email);
  await passwordField(page).fill(secret);
  await page.getByRole("button", { name: "Intră în cont" }).click();
}

test("sends the security headers", async ({ request }) => {
  const home = (await request.get("/")).headers();
  expect(home["content-security-policy"]).toContain("script-src-attr 'none'");
  expect(home["content-security-policy"]).not.toContain("unsafe");
  expect(home["cross-origin-resource-policy"]).toBe("same-origin");
  expect(home["x-content-type-options"]).toBe("nosniff");
  expect(home["x-frame-options"]).toBe("DENY");
  expect(home["x-powered-by"]).toBeUndefined();
  const admin = (await request.get("/admin")).headers();
  expect(admin["content-security-policy"]).toContain("frame-src 'none'");
  expect(admin["content-security-policy"]).not.toContain("https://");
  expect(admin["referrer-policy"]).toBe("no-referrer");
  expect(admin["x-robots-tag"]).toContain("noindex");
});

test("closes every admin endpoint to visitors and other sites", async ({ request }) => {
  const headers = { Origin: origin };
  const calls: [string, "GET" | "PUT" | "POST" | "PATCH" | "DELETE"][] = [
    ["leads", "GET"],
    ["leads/3f1b6f5e-8a53-4c3e-9d55-0d3a3a3a3a3a", "PATCH"],
    ["theme", "GET"],
    ["theme", "PUT"],
    ["security", "GET"],
    ["security", "DELETE"],
    ["password", "PUT"],
    ["two-factor", "POST"],
    ["two-factor", "PUT"],
    ["two-factor", "DELETE"],
  ];
  for (const [path, method] of calls) {
    const options = { method, headers, data: method === "GET" ? undefined : {} };
    const answer = await request.fetch(`/api/admin/${path}`, options);
    expect(answer.status(), `${method} ${path}`).toBe(401);
    const foreign = { ...options, headers: { ...headers, "Sec-Fetch-Site": "cross-site" } };
    expect((await request.fetch(`/api/admin/${path}`, foreign)).status()).toBe(403);
  }
});

test("accepts policy reports without answering anything", async ({ request }) => {
  const send = (data: string, type: string) =>
    request.post("/api/raport-csp", { data, headers: { "Content-Type": type } });
  const report = JSON.stringify({ "csp-report": { "effective-directive": "img-src" } });
  expect((await send(report, "application/csp-report")).status()).toBe(204);
  expect((await send(report, "text/plain")).status()).toBe(415);
  expect((await send("x".repeat(9000), "application/csp-report")).status()).toBe(413);
});

test("protects an account with two steps", async ({ page, browser }) => {
  test.slow();
  await saveAdmin(drizzle(sql, { schema }) as Database, email, password);
  await signIn(page);
  await expect(page.getByRole("heading", { name: "Securitatea contului" })).toBeVisible();

  await page.getByLabel("Parola contului").fill(password);
  await page.getByRole("button", { name: "Pornește verificarea în doi pași" }).click();
  await expect(page.getByRole("img", { name: /Cod QR/ })).toBeVisible();
  const key = await page.locator("span.font-mono").innerText();
  const secret = key.replace(/\s/g, "");
  const step = totpStep(Date.now());
  await page.getByLabel("Codul din aplicație").fill(totpCode(secret, step));
  await page.getByRole("button", { name: "Pornește verificarea" }).click();
  const codes = page.locator("ul.font-mono li");
  await expect(codes).toHaveCount(10);
  const recovery = await codes.allInnerTexts();
  await page.getByRole("button", { name: "Le-am salvat" }).click();
  await expect(page.getByText("Mai ai 10 coduri de rezervă")).toBeVisible();

  const context = await browser.newContext();
  const other = await context.newPage();
  await signIn(other);
  const code = other.getByLabel("Codul din aplicație");
  await code.fill(totpCode(secret, step));
  await other.getByRole("button", { name: "Intră în cont" }).click();
  await expect(other.getByText("Codul nu este corect sau a fost deja folosit.")).toBeVisible();
  await code.fill(recovery[0] ?? "");
  await other.getByRole("button", { name: "Intră în cont" }).click();
  await expect(other.getByText("Cod de rezervă folosit").first()).toBeVisible();
  await expect(other.getByText("Mai ai 9 coduri de rezervă")).toBeVisible();

  for (const width of [320, 1280]) {
    await other.setViewportSize({ width, height: 800 });
    const { violations } = await new AxeBuilder({ page: other }).analyze();
    expect(violations.map((item) => item.id)).toEqual([]);
    const overflow = await other.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }

  const next = `${randomBytes(18).toString("base64url")}`;
  await other.getByLabel("Parola actuală").fill(password);
  await other.getByLabel("Parola nouă", { exact: true }).fill("parolaparola");
  await other.getByLabel("Repetă parola nouă").fill("parolaparola");
  await other.locator("#parola-cod").fill(recovery[1] ?? "");
  await other.getByRole("button", { name: "Schimbă parola" }).click();
  await expect(other.getByText(/Parola repetă|Parola e ușor/)).toBeVisible();
  await other.getByLabel("Parola nouă", { exact: true }).fill(next);
  await other.getByLabel("Repetă parola nouă").fill(next);
  await other.getByRole("button", { name: "Schimbă parola" }).click();
  await expect(other.getByText("Parola a fost schimbată.")).toBeVisible();

  await page.reload();
  await expect(passwordField(page)).toBeVisible();
  await context.close();
});
