import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { fillLead, leadsNamed, randomAddress, sql, waitForMinimumFillTime } from "./support";

test.beforeEach(async ({ context }) => {
  await context.setExtraHTTPHeaders({ "x-forwarded-for": randomAddress() });
});

test.afterAll(() => sql.end());

const submit = "form button[type=submit]";

const payload = (name: string) => ({
  name,
  phone: "0722123456",
  service: "site",
  message: "Mesaj de test pentru API.",
  sourcePath: "/contact",
  idempotencyKey: randomUUID(),
  elapsedMs: 5000,
});

test("saves a valid lead and shows what happens next", async ({ page }) => {
  const name = `Valid ${randomUUID()}`;
  await page.goto("/creare-site-galati?utm_source=apel");
  await expect(page.locator("select[name=service]")).toHaveValue("site");
  await fillLead(page, name);
  await waitForMinimumFillTime(page);
  await page.locator(submit).click();
  await expect(page.getByRole("heading", { name: "Am primit cererea ta" })).toBeFocused();
  await expect.poll(async () => (await leadsNamed(name))[0]?.notification_status).toBe("sent");
  expect(await leadsNamed(name)).toMatchObject([
    { status: "new", phone: "+40722123456", source_path: "/creare-site-galati" },
  ]);
});

test("explains invalid input and focuses the first problem", async ({ page }) => {
  await page.goto("/contact");
  await page.getByLabel("Telefon", { exact: true }).fill("123");
  await page.locator(submit).click();
  const name = page.getByLabel("Nume", { exact: true });
  await expect(name).toBeFocused();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByLabel("Telefon", { exact: true })).toHaveAccessibleDescription(
    /nu pare corect/,
  );
});

test("keeps honeypot submissions as spam", async ({ page }) => {
  const name = `Spam ${randomUUID()}`;
  await page.goto("/contact?x=1#formular");
  await fillLead(page, name);
  await page.locator("select[name=service]").selectOption("altceva");
  await page.locator("input[name=website]").evaluate((input: HTMLInputElement) => {
    input.value = "https://spam.example";
  });
  await page.locator(submit).click();
  await expect(page.getByRole("heading", { name: "Am primit cererea ta" })).toBeVisible();
  expect(await leadsNamed(name)).toMatchObject([
    { status: "spam", notification_status: "skipped" },
  ]);
});

test("keeps the lead when email fails", async ({ page }) => {
  const name = `SMTPFAIL ${randomUUID()}`;
  await page.goto("/service-calculatoare-galati");
  await fillLead(page, name);
  await waitForMinimumFillTime(page);
  await page.locator(submit).click();
  await expect(page.getByRole("heading", { name: "Am primit cererea ta" })).toBeVisible();
  await expect.poll(async () => (await leadsNamed(name))[0]?.notification_status).toBe("failed");
});

test("limits repeated requests from one address", async ({ request, baseURL }) => {
  const headers = { origin: baseURL ?? "", "x-forwarded-for": randomAddress() };
  const statuses: number[] = [];
  for (let index = 0; index < 7; index += 1) {
    const response = await request.post("/api/leads", { headers, data: payload("Limita") });
    statuses.push(response.status());
  }
  expect(statuses[0]).toBe(201);
  expect(statuses.at(-1)).toBe(429);
});

test("stores a duplicate submission once", async ({ request, baseURL }) => {
  const name = `Dublu ${randomUUID()}`;
  const headers = { origin: baseURL ?? "", "x-forwarded-for": randomAddress() };
  const data = payload(name);
  const responses = await Promise.all([
    request.post("/api/leads", { headers, data }),
    request.post("/api/leads", { headers, data }),
  ]);
  expect(responses.map((response) => response.status())).toEqual([201, 201]);
  expect(await leadsNamed(name)).toHaveLength(1);
});

test("rejects foreign origins and oversized bodies", async ({ request, baseURL }) => {
  const foreign = await request.post("/api/leads", {
    headers: { origin: "https://evil.example" },
    data: payload("Strain"),
  });
  expect(foreign.status()).toBe(403);
  const oversized = await request.post("/api/leads", {
    headers: { origin: baseURL ?? "", "x-forwarded-for": randomAddress() },
    data: { ...payload("Mare"), message: "x".repeat(40_000) },
  });
  expect(oversized.status()).toBe(413);
});

test("shows direct contact when the server is unavailable", async ({ page }) => {
  await page.route("**/api/leads", (route) => route.abort());
  await page.goto("/contact");
  await fillLead(page, "Fara server");
  await page.locator("select[name=service]").selectOption("site");
  await page.locator(submit).click();
  const alert = page.locator("form [role=alert]");
  await expect(alert).toContainText("nu a putut fi trimisă");
  await expect(alert.getByRole("link", { name: "0700 000 000" })).toBeVisible();
});
