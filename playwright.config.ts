import { defineConfig, devices } from "@playwright/test";

const databasePort = 5434;
const databaseUrl =
  process.env.DATABASE_URL ?? `postgres://postgres:postgres@127.0.0.1:${databasePort}/postgres`;
process.env.E2E_DATABASE_URL = databaseUrl;

const appServer = {
  command: "pnpm start",
  url: "http://localhost:3000/api/health",
  reuseExistingServer: false,
  env: {
    PORT: "3000",
    HOSTNAME: "127.0.0.1",
    SITE_ENV: "test",
    SITE_FIXTURES: "1",
    DATABASE_URL: databaseUrl,
    SMTP_URL: "smtp://127.0.0.1:2535",
    MAIL_FROM: "site@example.com",
    LEADS_NOTIFY_TO: "echipa@example.com",
    TRUSTED_PROXY_HOPS: "1",
  },
};

const mailServer = {
  command: "tsx e2e/smtp-server.ts",
  url: "http://127.0.0.1:2536",
  reuseExistingServer: false,
  env: { SMTP_PORT: "2535", SMTP_HTTP_PORT: "2536" },
};

const databaseServer = {
  command: "tsx scripts/local-database.ts",
  port: databasePort,
  reuseExistingServer: false,
  env: { LOCAL_DB_PORT: String(databasePort), LOCAL_DB_DIR: ".data/e2e" },
};

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  workers: process.env.CI ? 2 : 6,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: "http://localhost:3000",
    channel: process.env.CI ? undefined : "chrome",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "desktop",
      testIgnore: /themes\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" },
    },
    {
      name: "mobile",
      testMatch: /(responsive|accessibility)\.spec\.ts/,
      use: { viewport: { width: 360, height: 740 }, hasTouch: true, isMobile: true },
    },
    {
      name: "themes",
      testMatch: /themes\.spec\.ts/,
      dependencies: ["desktop", "mobile"],
      use: { ...devices["Desktop Chrome"], channel: process.env.CI ? undefined : "chrome" },
    },
  ],
  webServer: process.env.DATABASE_URL
    ? [mailServer, appServer]
    : [databaseServer, mailServer, appServer],
});
