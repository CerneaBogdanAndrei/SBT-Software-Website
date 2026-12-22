import { expect, test } from "@playwright/test";
import { templates } from "./support";

for (const width of [320, 360, 412, 768, 1024, 1440]) {
  test(`fits ${width} px without horizontal scroll`, async ({ page }) => {
    await page.setViewportSize({ width, height: 740 });
    for (const path of templates) {
      await page.goto(path);
      const result = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - window.innerWidth,
        smallTargets: [...document.querySelectorAll("a, button, input, select, textarea, summary")]
          .filter((element) => {
            const box = (element.closest("label") ?? element).getBoundingClientRect();
            const hidden = box.width === 0 || element.closest("[aria-hidden=true]");
            const inline = element.closest("p, dd, li > p, .prose-site");
            const covering = getComputedStyle(element, "::after").position === "absolute";
            const skipLink = getComputedStyle(element).position === "fixed";
            return !hidden && !inline && !covering && !skipLink && box.height < 43.5;
          })
          .map((element) => element.outerHTML.slice(0, 120)),
      }));
      expect({ path, ...result }).toEqual({ path, overflow: result.overflow, smallTargets: [] });
      expect(result.overflow, path).toBeLessThanOrEqual(0);
    }
  });
}

test("opens, navigates and closes the mobile menu", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/");
  await page.getByRole("button", { name: "Meniu" }).click();
  const menu = page.locator("#meniu-mobil");
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await page.getByRole("button", { name: "Meniu" }).click();
  await menu.getByRole("link", { name: "Service calculatoare" }).click();
  await expect(page).toHaveURL(/service-calculatoare-galati/);
  await expect(page.locator("#meniu-mobil")).toBeHidden();
});

test("keeps the action bar away from fields and the footer", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto("/service-calculatoare-galati");
  const bar = page.getByRole("region", { name: "Acțiuni rapide" });
  await expect(bar.getByRole("link", { name: "Sună" })).toBeVisible();
  await expect(bar.getByRole("link", { name: "WhatsApp" })).toBeVisible();
  await page.locator("textarea[name=message]").focus();
  await expect(bar).toBeHidden();
  await page.locator("textarea[name=message]").blur();
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  const footer = await page.locator("footer").boundingBox();
  const barBox = await bar.boundingBox();
  expect((footer?.y ?? 0) + (footer?.height ?? 0)).toBeLessThanOrEqual((barBox?.y ?? 0) + 1);
  await page.goto("/creare-site-galati");
  await expect(bar.getByRole("link", { name: "Cere ofertă" })).toBeVisible();
});
