import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { templates } from "./support";

test("admin is accessible while it loads", async ({ page }) => {
  await page.route("**/api/admin/session", () => undefined);
  await page.goto("/admin");
  await expect(page.getByRole("status")).toBeVisible();
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((item) => item.id)).toEqual([]);
});

for (const path of templates) {
  test(`axe finds no problems on ${path}`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await page.locator("details").evaluateAll((items) => {
      for (const item of items) {
        item.removeAttribute("name");
        (item as HTMLDetailsElement).open = true;
      }
    });
    const { violations } = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
      .analyze();
    expect(
      violations.map((item) => `${item.id}: ${item.nodes.map((node) => node.target).join(" | ")}`),
    ).toEqual([]);
  });
}
