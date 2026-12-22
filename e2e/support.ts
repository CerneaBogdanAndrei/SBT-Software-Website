import { randomInt } from "node:crypto";
import type { Page } from "@playwright/test";
import postgres from "postgres";

export const templates = [
  "/",
  "/creare-site-galati",
  "/software-la-comanda",
  "/seo",
  "/service-calculatoare-galati",
  "/despre",
  "/contact",
  "/confidentialitate",
  "/cookies",
  "/termeni",
  "/termeni-service",
  "/program-gestiune",
  "/montaj-calculatoare",
  "/preturi",
  "/cere-oferta",
  "/admin",
  "/proiecte",
  "/proiecte/proiect-de-test",
  "/ghiduri",
  "/ghiduri/repari-sau-cumperi-alt-calculator",
  "/verificare-site",
  "/formular-indisponibil",
  "/pagina-care-nu-exista",
];

export const sql = postgres(process.env.E2E_DATABASE_URL ?? "", { max: 1 });

export function randomAddress(): string {
  return `198.51.${randomInt(0, 255)}.${randomInt(1, 255)}`;
}

export async function fillLead(page: Page, name: string): Promise<void> {
  await page.getByLabel("Nume", { exact: true }).fill(name);
  await page.getByLabel("Telefon", { exact: true }).fill("0722 123 456");
  await page.locator("textarea[name=message]").fill("Am nevoie de ajutor cu un proiect nou.");
}

export async function waitForMinimumFillTime(page: Page): Promise<void> {
  await page.waitForTimeout(3100);
}

export const leadsNamed = (name: string) =>
  sql<{ status: string; notification_status: string; phone: string; source_path: string }[]>`
    select status, notification_status, phone, source_path from leads where name = ${name}`;
