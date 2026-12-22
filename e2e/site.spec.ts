import { expect, test } from "@playwright/test";
import { templates } from "./support";

test("has no broken internal links and a clean console", async ({ page, request }) => {
  const problems: string[] = [];
  const links = new Set<string>();
  page.on("console", (message) => {
    if (message.type() === "error" && !message.location().url.includes("pagina-care-nu-exista")) {
      problems.push(message.text());
    }
  });
  page.on("pageerror", (error) => problems.push(error.message));
  for (const path of templates) {
    await page.goto(path);
    const found = await page
      .locator("a[href^='/']")
      .evaluateAll((items) => items.map((item) => item.getAttribute("href") ?? ""));
    for (const href of found) links.add(href.split("#")[0] || "/");
  }
  for (const href of links) {
    const response = await request.get(href);
    if (response.status() !== 200) problems.push(`${href} ${response.status()}`);
  }
  expect(problems).toEqual([]);
  expect(links.size).toBeGreaterThan(8);
});

test("every sitemap page is canonical, unique and has one h1", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1] ?? "");
  expect(urls.length).toBeGreaterThan(9);
  const titles = new Set<string>();
  for (const url of urls) {
    await page.goto(url);
    await expect(page.locator("h1")).toHaveCount(1);
    const canonical = await page.locator("link[rel=canonical]").getAttribute("href");
    expect(new URL(canonical ?? "").pathname).toBe(new URL(url).pathname);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(urls.length);
});

test("sends strict headers and hides non-production sites from crawlers", async ({ request }) => {
  const response = await request.get("/");
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("script-src 'self'");
  expect(headers["content-security-policy"]).not.toContain("unsafe");
  expect(headers["x-robots-tag"]).toContain("noindex");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
  expect(await (await request.get("/api/health")).json()).toEqual({ status: "ok" });
});

test("returns a useful 404", async ({ page }) => {
  const response = await page.goto("/pagina-care-nu-exista");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Pagina nu există");
  await expect(page.locator("main").getByRole("link", { name: "Contact" })).toBeVisible();
});

test("call and WhatsApp links work and report events without personal data", async ({ page }) => {
  await page.goto("/service-calculatoare-galati");
  const call = page.locator("main a[data-event=call_click]").first();
  await expect(call).toHaveAttribute("href", "tel:+40700000000");
  await expect(page.locator("main a[data-event=whatsapp_click]").first()).toHaveAttribute(
    "href",
    "https://wa.me/40700000000",
  );
  const event = await call.evaluate(
    (link) =>
      new Promise<unknown>((resolve) => {
        window.addEventListener("site:analytics", (item) => resolve((item as CustomEvent).detail));
        link.addEventListener("click", (click) => click.preventDefault());
        (link as HTMLAnchorElement).click();
      }),
  );
  expect(event).toEqual({ event: "call_click", page: "service", service: "service" });
});

test("redraws the example site as plain text without sending the name", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: /Numele firmei tale.*Magazin IT/ })).toBeVisible();
  const requests: string[] = [];
  page.on("request", (request) =>
    requests.push(decodeURIComponent(`${request.url()} ${request.postData() ?? ""}`)),
  );
  const field = page.getByLabel("Scrie numele firmei");
  await field.fill("");
  await field.pressSequentially("<b>Șerban</b> și fiii, un nume mai lung de patruzeci");
  expect((await field.inputValue()).length).toBe(40);
  await page.getByRole("radio", { name: "Salon" }).check({ force: true });
  const preview = page.getByRole("img", { name: /<b>Șerban<\/b>.*Salon/ });
  await expect(preview).toBeVisible();
  await expect(preview.locator("b")).toHaveCount(0);
  await field.fill("   ");
  await expect(page.getByRole("img", { name: /Numele firmei tale/ })).toBeVisible();
  expect(requests.filter((request) => /erban|fiii/i.test(request))).toEqual([]);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("shows the default example instead of dead controls", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("img", { name: /Numele firmei tale/ })).toBeVisible();
    await expect(page.getByLabel("Scrie numele firmei")).toBeHidden();
  });

  test("shows content, contact data and open answers", async ({ page }) => {
    await page.goto("/service-calculatoare-galati");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("main a[href^='tel:']").first()).toBeVisible();
    await page.getByText("Nu pornește", { exact: true }).click();
    await expect(page.getByText("Încearcă altă priză")).toBeVisible();
    expect(await page.content()).toMatch(/<noscript>.*Formularul are nevoie de JavaScript/s);
  });
});

test("dark mode follows the device and keeps the visitor's choice", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const mode = () => page.evaluate(() => document.documentElement.dataset.mode);
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  expect(await mode()).toBe("dark");
  await page.getByRole("button", { name: "Pornește tema luminoasă" }).click();
  expect(await mode()).toBe("light");
  await page.goto("/contact");
  expect(await mode()).toBe("light");
  await expect(page.getByRole("button", { name: "Pornește tema întunecată" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("footer shows the consumer protection links on every page", async ({ page }) => {
  for (const path of ["/", "/contact", "/cookies"]) {
    await page.goto(path);
    const footer = page.getByRole("contentinfo");
    const banner = footer.getByRole("img", { name: /soluționarea alternativă/ });
    await expect(footer.locator('a[href="https://reclamatiisal.anpc.ro"]')).toBeVisible();
    await expect(footer.locator('a[href="https://www.anpc.ro"]')).toBeVisible();
    await expect
      .poll(() => banner.evaluate((image: HTMLImageElement) => image.naturalWidth))
      .toBe(201);
  }
});
