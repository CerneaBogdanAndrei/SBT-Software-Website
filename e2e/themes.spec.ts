import { randomBytes } from "node:crypto";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { drizzle } from "drizzle-orm/postgres-js";
import { siteThemes } from "../src/config/themes";
import type { Database } from "../src/db/client";
import * as schema from "../src/db/schema";
import { saveAdmin } from "../src/lib/admin/accounts";
import { randomAddress, sql } from "./support";

test.describe.configure({ mode: "serial" });

const email = "admin-e2e@example.com";
const password = randomBytes(18).toString("base64url");
const origin = "http://localhost:3000";

async function signIn(page: Page) {
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": randomAddress() });
  await page.goto("/admin?tab=teme");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Parolă").fill(password);
  await page.getByRole("button", { name: "Intră în cont" }).click();
  await expect(page.getByRole("heading", { name: "Tema site-ului" })).toBeVisible();
}

const accent = (page: Page) =>
  page.evaluate(() =>
    getComputedStyle(document.documentElement).getPropertyValue("--color-accent").toLowerCase(),
  );

const setTheme = (page: Page, data: object) =>
  page.request.put("/api/admin/theme", { data, headers: { Origin: origin } });

test.beforeAll(async () => {
  await sql`delete from rate_limits`;
  await saveAdmin(drizzle(sql, { schema }) as Database, email, password);
});

test.afterAll(async () => {
  await sql`delete from site_settings`;
});

test("refuses visitors without a session and foreign origins", async ({ request }) => {
  const headers = { Origin: origin, "X-Forwarded-For": randomAddress() };
  for (const path of ["theme", "leads"]) {
    expect((await request.get(`/api/admin/${path}`)).status()).toBe(401);
  }
  const data = { active: "christmas" };
  expect((await request.put("/api/admin/theme", { data, headers })).status()).toBe(401);
  const foreign = { ...headers, Origin: "https://evil.example" };
  const login = { email, password };
  const refused = await request.post("/api/admin/session", { data: login, headers: foreign });
  expect(refused.status()).toBe(403);
  const wrong = { email, password: "alta-parola-gresita" };
  expect((await request.post("/api/admin/session", { data: wrong, headers })).status()).toBe(401);
});

test("activates a theme from the admin page after confirmation", async ({ page, context }) => {
  await signIn(page);
  const card = page.getByRole("listitem").filter({ hasText: "Tema de Crăciun" });
  await card.getByRole("button", { name: "Activează" }).click();
  await page.getByRole("button", { name: "Renunță" }).click();
  await expect(card.getByText("Inactivă")).toBeVisible();
  await card.getByRole("button", { name: "Activează" }).click();
  await page.getByRole("button", { name: "Da, activează" }).click();
  await expect(page.getByText("Tema a fost actualizată.")).toBeVisible();
  await expect(card.getByText("Activă", { exact: true })).toBeVisible();
  expect(await accent(page)).toBe("#ffce1f");

  const visitor = await context.browser()?.newPage();
  if (!visitor) throw new Error("No browser");
  await visitor.goto(origin);
  expect(await accent(visitor)).toBe("#b91c1c");
  await expect(visitor.locator("canvas")).toBeAttached();
  await visitor.getByRole("button", { name: "Oprește animația" }).click();
  await expect(visitor.getByRole("button", { name: "Pornește animația" })).toBeVisible();
  await visitor.goto(`${origin}/cere-oferta`);
  expect(await accent(visitor)).toBe("#b91c1c");
  await expect(visitor.locator("canvas")).toHaveCount(0);

  await card.getByRole("checkbox", { name: /ninsoare/ }).click();
  await expect(card.getByRole("checkbox", { name: /ninsoare/ })).not.toBeChecked();
  await visitor.goto(origin);
  await visitor.waitForTimeout(400);
  await expect(visitor.locator("canvas")).toHaveCount(0);
  await visitor.close();

  const log = await sql`select action from audit_logs order by id desc limit 1`;
  expect(log[0]?.action).toBe("site_theme: christmas -> christmas");
});

test("lists requests and changes their status", async ({ page }) => {
  await sql`insert into leads (service, name, phone, message, source_path, idempotency_key)
    values ('pachet', 'Cerere Admin', '+40722123456', 'Mesaj de test', '/cere-oferta', gen_random_uuid())`;
  await signIn(page);
  await page.getByRole("button", { name: "Cereri de ofertă" }).click();
  const lead = page.getByRole("listitem").filter({ hasText: "Cerere Admin" }).first();
  await lead.getByLabel("Stare").selectOption("contacted");
  await expect
    .poll(async () => (await sql`select status from leads where name = 'Cerere Admin'`)[0]?.status)
    .toBe("contacted");
  await page.setViewportSize({ width: 320, height: 740 });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
  await page.getByRole("button", { name: "Ieși din cont" }).click();
  await expect(page.getByLabel("Parolă")).toBeVisible();
  expect((await page.request.get("/api/admin/leads")).status()).toBe(401);
});

async function checkPages(page: Page, width: number, expected: string) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width, height: 800 });
  for (const path of [
    "/",
    "/service-calculatoare-galati",
    "/software-la-comanda",
    "/seo",
    "/preturi",
    "/cere-oferta?produs=montaj",
    "/ghiduri/repari-sau-cumperi-alt-calculator",
  ]) {
    await page.goto(path);
    expect(await accent(page)).toBe(expected);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2aa"]).analyze();
    const found = violations.flatMap((item) =>
      item.nodes.map((node) => `${path} ${width} ${item.id} ${node.target}`),
    );
    expect(found).toEqual([]);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow, `${path} ${width}`).toBeLessThanOrEqual(0);
  }
}

for (const theme of siteThemes.filter((item) => item.colors)) {
  test(`${theme.key} stays accessible and responsive`, async ({ page, context }) => {
    await signIn(page);
    expect((await setTheme(page, { active: theme.key })).status()).toBe(200);
    const expected = theme.colors?.accent.toLowerCase() ?? "";
    const phone = await context.newPage();
    await Promise.all([checkPages(page, 1440, expected), checkPages(phone, 360, expected)]);
  });
}
