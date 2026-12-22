import { describe, expect, it, vi } from "vitest";
import { siteUrl } from "@/config/brand";
import { parseEnv } from "@/lib/env";
import { headerSafe } from "@/lib/mail/mailer";
import { escapeHtml, leadNotification } from "@/lib/mail/templates";
import { buildContentSecurityPolicy } from "@/lib/security/csp";
import {
  BodyTooLargeError,
  clientAddress,
  isAllowedOrigin,
  readJsonBody,
} from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";
import type { Lead } from "@/db/schema";

const productionEnv = {
  SITE_ENV: "production",
  DATABASE_URL: "postgres://db",
  RATE_LIMIT_SECRET: "x".repeat(32),
  SMTP_URL: "smtp://mail",
  MAIL_FROM: "site@example.com",
  LEADS_NOTIFY_TO: "noi@example.com",
  TURNSTILE_SECRET_KEY: "secret",
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: "key",
};

describe("environment", () => {
  it("accepts a complete production environment", () => {
    expect(parseEnv(productionEnv).SITE_ENV).toBe("production");
  });

  it("names missing variables without printing values", () => {
    const { SMTP_URL: _omitted, ...incomplete } = productionEnv;
    void _omitted;
    expect(() => parseEnv(incomplete)).toThrow("SMTP_URL is required in production");
    expect(() => parseEnv({ ...productionEnv, RATE_LIMIT_SECRET: "scurt" })).toThrow(
      /^(?!.*scurt).*RATE_LIMIT_SECRET/,
    );
  });

  it("refuses fixtures in production", () => {
    expect(() => parseEnv({ ...productionEnv, SITE_FIXTURES: "1" })).toThrow("SITE_FIXTURES");
  });
});

describe("content security policy", () => {
  const base = { analyticsOrigin: null, development: false };

  it("allows inline scripts only by hash", () => {
    const policy = buildContentSecurityPolicy({ ...base, scriptHashes: ["sha256-abc"] });
    expect(policy).toContain("'sha256-abc'");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).not.toContain("unsafe");
  });
});

describe("requests", () => {
  it("takes the client address from the trusted hop", () => {
    const headers = new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2, 3.3.3.3" });
    expect(clientAddress(headers, 1)).toBe("3.3.3.3");
    expect(clientAddress(headers, 2)).toBe("2.2.2.2");
    expect(clientAddress(new Headers({ "x-forwarded-for": "text" }), 1)).toBe("unknown");
  });

  it("accepts only known origins", () => {
    const env = parseEnv({ ALLOWED_ORIGINS: "https://test.example.com" });
    expect(isAllowedOrigin(new URL(siteUrl).origin, env)).toBe(true);
    expect(isAllowedOrigin("https://test.example.com", env)).toBe(true);
    expect(isAllowedOrigin("https://evil.example", env)).toBe(false);
    expect(isAllowedOrigin(null, env)).toBe(false);
  });

  it("stops reading oversized bodies", async () => {
    const request = new Request("http://localhost", { method: "POST", body: "x".repeat(200) });
    await expect(readJsonBody(request, 100)).rejects.toBeInstanceOf(BodyTooLargeError);
  });
});

describe("turnstile", () => {
  const env = { TURNSTILE_SECRET_KEY: "secret", SITE_ENV: "production" as const };
  const answer = (body: object, status = 200) =>
    vi.fn<typeof fetch>(async () => Response.json(body, { status }));

  it("maps verification outcomes", async () => {
    expect(await verifyTurnstile(env, "t", answer({ success: true }))).toBe("passed");
    expect(await verifyTurnstile(env, "t", answer({ success: false }))).toBe("rejected");
    expect(await verifyTurnstile(env, "t", answer({}, 500))).toBe("unavailable");
    expect(await verifyTurnstile(env, undefined, answer({ success: true }))).toBe("rejected");
  });

  it("does not skip verification in production", async () => {
    const outcome = await verifyTurnstile({ ...env, TURNSTILE_SECRET_KEY: undefined }, "t");
    expect(outcome).toBe("unavailable");
  });
});

describe("email content", () => {
  it("removes line breaks from headers", () => {
    expect(headerSafe("Ion\r\nBcc: a@b.ro")).toBe("Ion Bcc: a@b.ro");
  });

  it("escapes visitor content in html", () => {
    const lead = {
      service: "site",
      name: "<img src=x onerror=alert(1)>",
      phone: "+40722123456",
      email: null,
      company: null,
      message: "<script>1</script>",
      sourcePath: "/",
      utmSource: null,
      utmMedium: null,
      utmCampaign: null,
    } as Lead;
    const { html } = leadNotification(lead, "noi@example.com");
    expect(html).not.toContain("<script>");
    expect(html).not.toContain("<img");
    expect(escapeHtml(`"'&`)).toBe("&quot;&#39;&amp;");
  });
});
