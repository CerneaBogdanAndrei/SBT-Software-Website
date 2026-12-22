import { expect, test } from "@playwright/test";
import { randomAddress } from "./support";

test("refuses internal addresses with the same message as invalid ones", async ({ page }) => {
  await page.goto("/verificare-site");
  const field = page.getByLabel("Adresa site-ului");
  for (const address of ["http://127.0.0.1", "http://169.254.169.254", "ftp://firma.ro"]) {
    await field.fill(address);
    await page.getByRole("button", { name: "Verifică site-ul" }).click();
    await expect(field).toHaveAccessibleDescription(/nu poate fi verificată/);
    await expect(field).toBeFocused();
  }
});

test("shows the report without asking for contact details", async ({ page }) => {
  await page.route("**/api/verificare-site", (route) =>
    route.fulfill({
      json: {
        report: {
          host: "firma.example",
          checks: [
            { id: "https", status: "fail" },
            { id: "title", status: "warn", value: 5 },
            { id: "viewport", status: "pass" },
          ],
          priorities: ["https", "title"],
        },
      },
    }),
  );
  await page.goto("/verificare-site");
  await page.getByLabel("Adresa site-ului").fill("firma.example");
  await page.getByRole("button", { name: "Verifică site-ul" }).click();
  await expect(page.getByRole("heading", { name: "Raport pentru firma.example" })).toBeFocused();
  await expect(page.getByText("1 din 3 verificări sunt în regulă.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Cere auditul complet" })).toBeVisible();
});

test("limits repeated checks", async ({ request, baseURL }) => {
  const headers = { origin: baseURL ?? "", "x-forwarded-for": randomAddress() };
  const statuses: number[] = [];
  for (let index = 0; index < 8; index += 1) {
    const response = await request.post("/api/verificare-site", {
      headers,
      data: { url: "http://nu-exista.invalid" },
    });
    statuses.push(response.status());
  }
  expect(statuses[0]).toBe(422);
  expect(statuses.at(-1)).toBe(429);
});
