import { randomUUID } from "node:crypto";
import { expect, test } from "@playwright/test";
import { randomAddress, sql } from "./support";

const origin = "http://localhost:3000";
const attacks = [
  "'; DROP TABLE leads; --",
  "' OR '1'='1' --",
  "x' UNION SELECT password_hash FROM admin_users --",
  "x'||(SELECT pg_sleep(5))||'",
  "$$; SELECT pg_sleep(5); $$",
  "\\'; DELETE FROM leads WHERE 1=1; --",
  "<script>alert(1)</script>",
  "${7*7}{{7*7}}<%= 7*7 %>",
  "../../../../etc/passwd",
  "%27%20OR%201=1",
];

test("stores SQL and script attacks as plain text", async ({ request }) => {
  for (const attack of attacks) {
    const key = randomUUID();
    const started = Date.now();
    const answer = await request.post("/api/leads", {
      headers: { Origin: origin, "X-Forwarded-For": randomAddress() },
      data: {
        name: attack,
        phone: "0722123456",
        service: "site",
        message: `${attack} mesaj`,
        company: attack,
        idempotencyKey: key,
        sourcePath: attack,
        utmSource: attack,
        elapsedMs: 5000,
      },
    });
    expect(answer.status(), attack).toBe(201);
    expect(Date.now() - started, attack).toBeLessThan(4000);
    const [row] = await sql`select * from leads where idempotency_key = ${key}`;
    expect(row).toMatchObject({ name: attack, company: attack, source_path: "/" });
  }
});

test("refuses attacks in typed fields and in sign in", async ({ request }) => {
  const send = (path: string, data: unknown) =>
    request.post(path, {
      headers: { Origin: origin, "X-Forwarded-For": randomAddress() },
      data: data as object,
    });
  const lead = {
    name: "Test Injectare",
    phone: "0722123456",
    service: "site",
    message: "Un mesaj de test",
    idempotencyKey: randomUUID(),
    sourcePath: "/",
    elapsedMs: 5000,
  };
  const invalid = [
    { phone: attacks[0] },
    { service: attacks[1] },
    { email: "a@b.ro' OR 1=1 --" },
    { idempotencyKey: attacks[2] },
    { name: { $ne: null } },
    { name: ["a", "b"] },
    { elapsedMs: "5000; SELECT 1" },
    { message: "octet nul \u0000 ascuns" },
    { name: "Ion\u0000Pop" },
    { company: "Firma\u0000" },
  ];
  for (const change of invalid) {
    const answer = await send("/api/leads", { ...lead, ...change });
    expect(answer.status(), JSON.stringify(change)).toBe(422);
  }
  for (const attack of attacks) {
    const answer = await send("/api/admin/session", { email: attack, password: attack });
    expect(answer.status(), attack).toBe(401);
  }
  const operators = { email: { $gt: "" }, password: { $gt: "" } };
  expect((await send("/api/admin/session", operators)).status()).toBe(401);
  const nul = { email: "admin@example.com", password: "a\u0000b" };
  expect((await send("/api/admin/session", nul)).status()).toBe(401);
});

test("does not follow foreign redirects or reveal errors", async ({ request }) => {
  const paths = [
    "//evil.example/",
    "/\\evil.example",
    "/%2F%2Fevil.example/",
    "/%5Cevil.example/",
    "/admin/../../etc/passwd",
    "/ghiduri/'%20OR%201=1--",
    "/og/..%2F..%2Fpackage.json",
    "/%00",
    "/%E0%A4%A",
  ];
  for (const path of paths) {
    const answer = await request.get(`${origin}${path}`, { maxRedirects: 0 });
    expect(answer.status(), path).toBeLessThan(500);
    const target = new URL(answer.headers().location ?? "/", origin);
    expect(target.origin, path).toBe(origin);
    expect(await answer.text()).not.toMatch(/node_modules|at .+\.js:\d+/);
  }
});
