import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { Database } from "@/db/client";
import { leads, rateLimits } from "@/db/schema";
import { csvCell, toCsv } from "@/lib/leads/csv";
import { notifyAboutLead } from "@/lib/leads/notify";
import { normalizeRomanianPhone } from "@/lib/leads/phone";
import { anonymizeLeadsBefore, findUnnotified, listLeads } from "@/lib/leads/repository";
import { fieldErrorsFrom, leadFieldsSchema } from "@/lib/leads/schema";
import { submitLead } from "@/lib/leads/submit";
import type { Mailer, MailMessage } from "@/lib/mail/mailer";
import { consumeRateLimit, leadRule } from "@/lib/security/rate-limit";

let db: Database;

beforeAll(async () => {
  const instance = drizzle(new PGlite());
  await migrate(instance, { migrationsFolder: "drizzle" });
  db = instance as unknown as Database;
});

beforeEach(async () => {
  await db.delete(leads);
  await db.delete(rateLimits);
});

const validPayload = () => ({
  name: "Ștefan Ionescu",
  phone: "0722 123 456",
  service: "site",
  message: "Vreau un site pentru un atelier auto.",
  email: "",
  company: "",
  website: "",
  sourcePath: "/creare-site-galati",
  idempotencyKey: crypto.randomUUID(),
  elapsedMs: 9000,
});

const dependencies = () => ({
  db,
  allowRequest: async () => true,
  verifyChallenge: async () => "passed" as const,
});

describe("phone numbers", () => {
  it.each([
    ["0722123456", "+40722123456"],
    ["0722 123 456", "+40722123456"],
    ["0722.123.456", "+40722123456"],
    ["+40 722 123 456", "+40722123456"],
    ["0040722123456", "+40722123456"],
    ["40722123456", "+40722123456"],
    ["(0236) 123-456", "+40236123456"],
    ["+40 (0)722 123 456", "+40722123456"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeRomanianPhone(input)).toBe(expected);
  });

  it.each(["", "123", "0922123456", "07221234567", "0722abc456", "+44 7700 900123"])(
    "rejects %s",
    (input) => expect(normalizeRomanianPhone(input)).toBeNull(),
  );
});

describe("lead validation", () => {
  it("reports one Romanian message per field", () => {
    const result = leadFieldsSchema.safeParse({
      name: "",
      phone: "",
      service: "",
      message: "scurt",
      email: "gresit",
      company: "",
    });
    expect(result.success).toBe(false);
    if (result.success) return;
    expect(Object.keys(fieldErrorsFrom(result.error)).sort()).toEqual([
      "email",
      "message",
      "name",
      "phone",
      "service",
    ]);
  });

  it("rejects line breaks in single line fields", () => {
    const result = leadFieldsSchema.safeParse({ ...validPayload(), name: "Ion\r\nBcc: x@y.ro" });
    expect(result.success).toBe(false);
  });
});

describe("lead submission", () => {
  it("saves a valid lead with a normalized phone", async () => {
    const result = await submitLead(validPayload(), dependencies());
    expect(result.kind).toBe("accepted");
    const [saved] = await listLeads(db);
    expect(saved).toMatchObject({ phone: "+40722123456", status: "new", email: null });
  });

  it("stores a repeated submission once", async () => {
    const payload = validPayload();
    await submitLead(payload, dependencies());
    const repeated = await submitLead(payload, dependencies());
    expect(repeated).toEqual({ kind: "accepted", lead: null });
    expect(await listLeads(db)).toHaveLength(1);
  });

  it("keeps honeypot submissions as spam without a notification", async () => {
    const result = await submitLead({ ...validPayload(), website: "x" }, dependencies());
    expect(result).toEqual({ kind: "accepted", lead: null });
    expect(await listLeads(db)).toMatchObject([{ status: "spam", notificationStatus: "skipped" }]);
  });

  it("rejects fast, limited and unverified submissions without saving", async () => {
    const fast = await submitLead({ ...validPayload(), elapsedMs: 200 }, dependencies());
    const limited = await submitLead(validPayload(), {
      ...dependencies(),
      allowRequest: async () => false,
    });
    const unverified = await submitLead(validPayload(), {
      ...dependencies(),
      verifyChallenge: async () => "rejected",
    });
    expect([fast.kind, limited.kind, unverified.kind]).toEqual([
      "too-fast",
      "rate-limited",
      "challenge-failed",
    ]);
    expect(await listLeads(db)).toHaveLength(0);
  });
});

describe("notifications", () => {
  const allowed = async () => true;
  const savedLead = async (email = "") => {
    const result = await submitLead({ ...validPayload(), email }, dependencies());
    if (result.kind !== "accepted" || !result.lead) throw new Error("Lead was not saved");
    return result.lead;
  };

  it("marks a failed email for retry and keeps the lead", async () => {
    const output = vi.spyOn(process.stdout, "write").mockReturnValue(true);
    const mailer: Mailer = { send: () => Promise.reject(new Error("smtp down")) };
    const lead = await savedLead();
    expect(await notifyAboutLead(db, mailer, "noi@example.com", lead, allowed)).toBe(false);
    const logged = output.mock.calls.join("");
    output.mockRestore();
    const waiting = await findUnnotified(db, new Date(Date.now() + 1000));
    expect(waiting).toMatchObject([{ notificationStatus: "failed", notificationAttempts: 1 }]);
    expect(logged).toContain(lead.id);
    expect(logged).not.toContain(lead.name);
    expect(logged).not.toContain(lead.phone);
  });

  it("notifies the team and confirms to the visitor", async () => {
    const sent: MailMessage[] = [];
    const mailer: Mailer = { send: async (message) => void sent.push(message) };
    const recipient = "client@example.com";
    await notifyAboutLead(db, mailer, "noi@example.com", await savedLead(recipient), allowed);
    expect(sent.map((message) => message.to)).toEqual(["noi@example.com", "client@example.com"]);
    expect(await findUnnotified(db, new Date(Date.now() + 1000))).toHaveLength(0);
    const refused = async () => false;
    await notifyAboutLead(db, mailer, "noi@example.com", await savedLead(recipient), refused);
    expect(sent.at(-1)?.to).toBe("noi@example.com");
    expect(sent).toHaveLength(3);
  });
});

describe("retention", () => {
  it("anonymizes only leads older than the cutoff", async () => {
    await submitLead(validPayload(), dependencies());
    expect(await anonymizeLeadsBefore(db, new Date(Date.now() - 60_000))).toBe(0);
    expect(await anonymizeLeadsBefore(db, new Date(Date.now() + 60_000))).toBe(1);
    expect(await listLeads(db)).toMatchObject([{ name: "anonimizat", phone: "anonimizat" }]);
  });
});

describe("rate limit", () => {
  it("allows the configured number of requests per window", async () => {
    const attempts: boolean[] = [];
    for (let index = 0; index <= leadRule.limit; index += 1) {
      attempts.push(await consumeRateLimit(db, leadRule, "203.0.113.5", "secret", 1_000_000));
    }
    expect(attempts.filter(Boolean)).toHaveLength(leadRule.limit);
    expect(attempts.at(-1)).toBe(false);
    const later = 1_000_000 + leadRule.windowMs * 2;
    expect(await consumeRateLimit(db, leadRule, "203.0.113.5", "secret", later)).toBe(true);
  });

  it("stores no raw address", async () => {
    await consumeRateLimit(db, leadRule, "203.0.113.9", "secret");
    expect(JSON.stringify(await db.select().from(rateLimits))).not.toContain("203.0.113.9");
  });
});

describe("csv export", () => {
  it.each(["=1+1", "+40722", "-1", "@SUM(A1)", "\t=1", "  =1"])("neutralizes %j", (value) => {
    expect(csvCell(value).startsWith(`"'`)).toBe(true);
  });

  it("quotes and separates cells", () => {
    expect(toCsv([{ a: 'x"y', b: null }], ["a", "b"])).toBe('\uFEFF"a","b"\r\n"x""y",""\r\n');
  });
});
