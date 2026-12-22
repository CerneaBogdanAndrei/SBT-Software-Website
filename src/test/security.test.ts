import { describe, expect, it, vi } from "vitest";
import { siteUrl } from "@/config/brand";
import { parseEnv } from "@/lib/env";
import { headerSafe } from "@/lib/mail/mailer";
import { escapeHtml, leadNotification } from "@/lib/mail/templates";
import { buildContentSecurityPolicy } from "@/lib/security/csp";
import { createBurstGate, readCspReport } from "@/lib/security/csp-report";
import { securityTxt } from "@/lib/security/security-txt";
import {
  BodyTooLargeError,
  clientAddress,
  isAllowedOrigin,
  isForeignFetch,
  readJsonBody,
} from "@/lib/security/request";
import { verifyTurnstile } from "@/lib/security/turnstile";
import type { Lead } from "@/db/schema";

const productionEnv = {
  SITE_ENV: "production",
  DATABASE_URL: "postgres://db",
  RATE_LIMIT_SECRET: "0123456789abcdef0123456789abcdef",
  ADMIN_ENCRYPTION_KEY: "fedcba9876543210fedcba9876543210",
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

  it("refuses weak, reused and missing secrets on every public server", () => {
    const { RATE_LIMIT_SECRET, ADMIN_ENCRYPTION_KEY } = productionEnv;
    const weak = { ...productionEnv, ADMIN_ENCRYPTION_KEY: "a".repeat(40) };
    expect(() => parseEnv(weak)).toThrow("must be random");
    const reused = { ...productionEnv, ADMIN_ENCRYPTION_KEY: RATE_LIMIT_SECRET };
    expect(() => parseEnv(reused)).toThrow("must differ");
    expect(() => parseEnv({ SITE_ENV: "staging", DATABASE_URL: "postgres://db" })).toThrow(
      "RATE_LIMIT_SECRET is required in staging",
    );
    const staging = {
      SITE_ENV: "staging",
      DATABASE_URL: "postgres://db",
      RATE_LIMIT_SECRET,
      ADMIN_ENCRYPTION_KEY,
    };
    expect(parseEnv(staging).SITE_ENV).toBe("staging");
    expect(() => parseEnv({ ...staging, ALLOWED_ORIGINS: "http://a.example" })).toThrow("https");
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

  it("keeps third parties out of the admin page", () => {
    const policy = buildContentSecurityPolicy({
      scriptHashes: [],
      development: false,
      analyticsOrigin: "https://statistici.example",
      admin: true,
      upgradeInsecure: true,
    });
    expect(policy).not.toContain("https://");
    expect(policy).toContain("frame-src 'none'");
    expect(policy).toContain("; upgrade-insecure-requests;");
  });

  it("keeps only the directive and the origin from reports", () => {
    const report = (uri: string, directive = "script-src-elem") =>
      readCspReport({ "csp-report": { "effective-directive": directive, "blocked-uri": uri } });
    expect(report("https://evil.example/a?email=ion@example.com")).toEqual({
      directive: "script-src-elem",
      blocked: "https://evil.example",
    });
    expect(report("inline")?.blocked).toBe("inline");
    expect(report("ion@example.com")?.blocked).toBe("unknown");
    expect(report("inline", "x\ny")).toBeNull();
    expect(readCspReport("text")).toBeNull();
  });

  it("stops logging reports during a flood", () => {
    const allow = createBurstGate(2, 1000);
    expect([allow(0), allow(1), allow(2), allow(1000)]).toEqual([true, true, false, true]);
  });
});

describe("requests", () => {
  it("takes the client address from the trusted hop", () => {
    const headers = new Headers({ "x-forwarded-for": "1.1.1.1, 2.2.2.2, 3.3.3.3" });
    expect(clientAddress(headers, 1)).toBe("3.3.3.3");
    expect(clientAddress(headers, 2)).toBe("2.2.2.2");
    expect(clientAddress(new Headers({ "x-forwarded-for": "text" }), 1)).toBe("unknown");
  });

  it("groups IPv6 addresses by network", () => {
    const read = (value: string) => clientAddress(new Headers({ "x-forwarded-for": value }), 1);
    expect(read("2001:db8:1:2:aaaa::1")).toBe(read("2001:db8:1:2:bbbb::9"));
    expect(read("2001:db8:1:2::1")).not.toBe(read("2001:db8:1:3::1"));
    expect(read("::ffff:9.9.9.9")).toBe("9.9.9.9");
  });

  it("recognises requests started by other sites", () => {
    const from = (value?: string) =>
      isForeignFetch(new Headers(value ? { "sec-fetch-site": value } : {}));
    expect(["cross-site", "same-site"].map(from)).toEqual([true, true]);
    expect(["same-origin", "none", undefined].map(from)).toEqual([false, false, false]);
  });

  it("publishes security.txt only with a real contact", () => {
    expect(securityTxt(null, new Date())).toBeNull();
    const text = securityTxt("noi@example.com", new Date("2026-01-01T10:00:00Z"));
    expect(text).toContain("Contact: mailto:noi@example.com");
    expect(text).toContain("Expires: 2026-06-30T00:00:00.000Z");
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
  const env = {
    TURNSTILE_SECRET_KEY: "secret",
    SITE_ENV: "production" as const,
    ALLOWED_ORIGINS: undefined,
  };
  const hostname = new URL(siteUrl).hostname;
  const answer = (body: object, status = 200) =>
    vi.fn<typeof fetch>(async () => Response.json(body, { status }));

  it("maps verification outcomes", async () => {
    expect(await verifyTurnstile(env, "t", answer({ success: true, hostname }))).toBe("passed");
    expect(
      await verifyTurnstile(env, "t", answer({ success: true, hostname: "evil.example" })),
    ).toBe("rejected");
    expect(await verifyTurnstile(env, "t", answer({ success: false }))).toBe("rejected");
    expect(await verifyTurnstile(env, "t", answer({}, 500))).toBe("unavailable");
    expect(await verifyTurnstile(env, undefined, answer({ success: true, hostname }))).toBe(
      "rejected",
    );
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
