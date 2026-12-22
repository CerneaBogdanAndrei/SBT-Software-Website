import { expect, test } from "@playwright/test";
import { leadsNamed, randomAddress, sql, waitForMinimumFillTime } from "./support";

test("builds a request from the chosen products and saves it", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "X-Forwarded-For": randomAddress() });
  await page.goto("/creare-site-galati");
  await page.locator("header").getByRole("link", { name: "Cere ofertă" }).click();
  await expect(page.getByRole("checkbox", { name: /Site de prezentare/ })).toBeChecked();
  const message = page.getByLabel("Mesajul tău");
  await expect(message).toHaveValue(/- Site de prezentare/);
  await page.getByRole("checkbox", { name: /Program de gestiune/ }).check();
  await page.getByRole("radio", { name: /Magazin/ }).check();
  await expect(message).toHaveValue(/- Program de gestiune[\s\S]*Pentru: Magazin/);
  await expect(page.getByRole("link", { name: "Trimite pe WhatsApp" })).toHaveAttribute(
    "href",
    /text=.*Program%20de%20gestiune/,
  );
  await message.fill("Textul meu, scris de mână.");
  await page.getByRole("checkbox", { name: /Montaj/ }).check();
  await expect(message).toHaveValue("Textul meu, scris de mână.");
  await page.getByRole("button", { name: /Rescrie mesajul/ }).click();
  await expect(message).toHaveValue(/- Montaj calculator/);

  const name = `Oferta ${Date.now()}`;
  await page.getByLabel("Nume", { exact: true }).fill(name);
  await page.getByLabel("Telefon", { exact: true }).fill("0722 123 456");
  await waitForMinimumFillTime(page);
  await page.getByRole("button", { name: "Trimite cererea" }).click();
  await expect(page.getByRole("heading", { name: "Am primit cererea ta" })).toBeVisible();
  const [lead] = await leadsNamed(name);
  expect(lead?.source_path).toBe("/cere-oferta");
  const [saved] = await sql<{ service: string; message: string }[]>`
    select service, message from leads where name = ${name}`;
  expect(saved?.service).toBe("pachet");
  expect(saved?.message).toContain("Montaj calculator");
});

test("prints only the chosen list", async ({ page }) => {
  await page.goto("/cere-oferta?produs=montaj");
  await expect(page.getByRole("checkbox", { name: /Montaj/ })).toBeChecked();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".print-sheet")).toBeVisible();
  await expect(page.locator(".print-sheet")).toContainText("Montaj calculator");
  await expect(page.locator("header").first()).toBeHidden();
  await expect(page.locator("#formular")).toBeHidden();
});
