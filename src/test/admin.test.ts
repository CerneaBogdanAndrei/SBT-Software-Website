import { randomBytes, scryptSync } from "node:crypto";
import { PGlite } from "@electric-sql/pglite";
import { eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, describe, expect, it, vi } from "vitest";
import type { Database } from "@/db/client";
import { prepareRuntimeRole, runtimeRole } from "@/db/runtime-role";
import { adminSessions, adminUsers, auditLogs } from "@/db/schema";
import {
  changePassword,
  checkPassword,
  closeOtherSessions,
  describeDevice,
  findSession,
  listSessions,
  openSession,
  removeAdmin,
  resetTwoFactor,
  saveAdmin,
  signOut,
} from "@/lib/admin/accounts";
import { recentAudit, recordAudit } from "@/lib/admin/audit";
import { authenticate } from "@/lib/admin/authenticate";
import { needsRehash, passwordProblem } from "@/lib/admin/password";
import { mustEnableTwoFactor } from "@/lib/admin/route";
import { fromBase32, matchingStep, toBase32, totpCode, totpStep } from "@/lib/admin/totp";
import { confirmTwoFactor, disableTwoFactor, startTwoFactor } from "@/lib/admin/two-factor";
import { adminEncryptionKey, parseEnv } from "@/lib/env";
import { loginAccountRule } from "@/lib/security/rate-limit";
import { seal, unseal } from "@/lib/security/secret-box";

const email = "echipa@example.com";
const password = "o fraza lunga de proba";
const env = parseEnv({ SITE_ENV: "test" });
const key = adminEncryptionKey(env);
let db: Database;

async function adminId(address = email): Promise<string> {
  const [user] = await db.select().from(adminUsers).where(eq(adminUsers.email, address));
  if (!user) throw new Error("Missing account");
  return user.id;
}

const signIn = (code?: string, secret = password, address = email) =>
  authenticate({ db, env }, { email: address, password: secret, code });

beforeAll(async () => {
  vi.spyOn(process.stdout, "write").mockReturnValue(true);
  const instance = drizzle(new PGlite());
  await migrate(instance, { migrationsFolder: "drizzle" });
  db = instance as unknown as Database;
  await saveAdmin(db, email, password);
});

describe("one-time codes", () => {
  const secret = toBase32(Buffer.from("12345678901234567890"));

  it("matches the RFC 6238 vectors", () => {
    expect(fromBase32(secret).toString()).toBe("12345678901234567890");
    expect(totpCode(secret, totpStep(59_000))).toBe("287082");
    expect(totpCode(secret, totpStep(1_111_111_109_000))).toBe("081804");
    expect(totpCode(secret, totpStep(20_000_000_000_000))).toBe("353130");
  });

  it("accepts one step of clock drift and nothing more", () => {
    const now = 1_700_000_000_000;
    const at = (offset: number) =>
      matchingStep(secret, totpCode(secret, totpStep(now) + offset), now);
    expect([at(-1), at(0), at(1)].every((step) => step !== null)).toBe(true);
    expect([at(-2), at(2)]).toEqual([null, null]);
    expect(matchingStep(secret, "12345", now)).toBeNull();
  });
});

describe("secret box", () => {
  it("opens only with the same key and owner", () => {
    const sealed = seal("text", "cheie-1", "ana");
    expect(sealed).not.toContain("text");
    expect(unseal(sealed, "cheie-1", "ana")).toBe("text");
    expect(() => unseal(sealed, "cheie-2", "ana")).toThrow();
    expect(() => unseal(sealed, "cheie-1", "ion")).toThrow();
  });
});

describe("passwords", () => {
  it("refuses short, repetitive and guessable passwords", () => {
    for (const weak of ["scurta", "aaaaaaaaaaaaaaa", "Parola123456!", "echipa-admin-1"]) {
      expect(passwordProblem(weak, email), weak).not.toBeNull();
    }
    expect(passwordProblem(password, email)).toBeNull();
    expect(passwordProblem("x9".repeat(150), email)).not.toBeNull();
  });

  it("upgrades hashes made with the old cost", async () => {
    const salt = randomBytes(16);
    const old = scryptSync(password, salt, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 2 ** 26 });
    const passwordHash = `${salt.toString("base64url")}.${old.toString("base64url")}`;
    await db.insert(adminUsers).values({ email: "vechi@example.com", passwordHash });
    expect((await checkPassword(db, "vechi@example.com", password)).correct).toBe(true);
    const [user] = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, "vechi@example.com"));
    expect(needsRehash(user?.passwordHash ?? "")).toBe(false);
    expect((await checkPassword(db, "vechi@example.com", password)).correct).toBe(true);
  });
});

describe("sessions", () => {
  it("ends after inactivity, after the absolute limit and on sign out", async () => {
    const id = await adminId();
    const start = Date.now();
    const after = (minutes: number) => new Date(start + minutes * 60_000);
    const token = await openSession(db, id, "Chrome", after(0));
    expect((await findSession(db, token, after(50)))?.email).toBe(email);
    expect(await findSession(db, token, after(100))).not.toBeNull();
    expect(await findSession(db, token, after(161))).toBeNull();

    const busy = await openSession(db, id, "Chrome", after(0));
    for (let minute = 30; minute < 720; minute += 30) await findSession(db, busy, after(minute));
    expect(await findSession(db, busy, after(719))).not.toBeNull();
    expect(await findSession(db, busy, after(721))).toBeNull();

    const last = await openSession(db, id, "Chrome");
    await signOut(db, last);
    expect(await findSession(db, last)).toBeNull();
    expect(await findSession(db, undefined)).toBeNull();
  });

  it("stores only a hash of the token", async () => {
    const token = await openSession(db, await adminId(), "Chrome");
    expect(JSON.stringify(await db.select().from(adminSessions))).not.toContain(token);
  });

  it("closes the other sessions and all of them on a new password", async () => {
    const id = await adminId();
    const first = await openSession(db, id, "Chrome, Windows");
    const second = await openSession(db, id, "Safari, iOS");
    expect((await listSessions(db, id, second)).filter((item) => item.current)).toHaveLength(1);
    await closeOtherSessions(db, id, second);
    expect(await findSession(db, first)).toBeNull();
    expect(await findSession(db, second)).not.toBeNull();
    await changePassword(db, id, password);
    expect(await findSession(db, second)).toBeNull();
  });

  it("names the device without keeping the full user agent", () => {
    expect(describeDevice("Mozilla/5.0 (Windows NT 10.0) Chrome/140 Safari/537 Edg/140")).toBe(
      "Edge, Windows",
    );
    expect(describeDevice("<script>")).toBe("Dispozitiv necunoscut");
  });
});

describe("two-factor authentication", () => {
  it("asks for a code, refuses replays and accepts each recovery code once", async () => {
    const id = await adminId();
    const started = await startTwoFactor(db, key, { id, email });
    if (!started) throw new Error("Not started");
    const { secret } = started;
    const [stored] = await db.select().from(adminUsers).where(eq(adminUsers.id, id));
    expect(stored?.totpSecret).not.toContain(secret);
    expect("user" in (await signIn())).toBe(true);

    const now = Date.now();
    expect(await confirmTwoFactor(db, key, id, "000000", now - 86_400_000)).toBeNull();
    const code = totpCode(secret, totpStep(now));
    const codes = await confirmTwoFactor(db, key, id, code, now);
    expect(new Set(codes).size).toBe(10);
    expect(await startTwoFactor(db, key, { id, email })).toBeNull();

    expect(await signIn()).toEqual({ failure: "code-required" });
    expect(await signIn(code)).toEqual({ failure: "wrong-code" });
    expect("user" in (await signIn(totpCode(secret, totpStep(now) + 1)))).toBe(true);

    const recovery = codes?.[0] ?? "";
    expect(await signIn(recovery.toLowerCase())).toMatchObject({ usedRecoveryCode: true });
    expect(await signIn(recovery)).toEqual({ failure: "wrong-code" });
    expect(await signIn(codes?.[1], "alta parola gresita")).toEqual({
      failure: "wrong-credentials",
    });
  });

  it("limits code guesses even with the right password", async () => {
    const results = [];
    for (let attempt = 0; attempt < 9; attempt += 1) results.push(await signIn("ABCD-EFGH-JKMN"));
    expect(results.at(-1)).toEqual({ failure: "rate-limited" });
  });

  it("can be turned off or reset", async () => {
    await disableTwoFactor(db, await adminId());
    expect("user" in (await signIn())).toBe(true);
    expect(await resetTwoFactor(db, email)).toBe(true);
    expect(await resetTwoFactor(db, "nimeni@example.com")).toBe(false);
  });

  it("is mandatory on public servers", () => {
    const admin = { id: "1", email, twoFactor: false };
    const at = (SITE_ENV: "test" | "staging" | "production") => ({ ...env, SITE_ENV });
    expect(mustEnableTwoFactor(at("production"), admin)).toBe(true);
    expect(mustEnableTwoFactor(at("staging"), admin)).toBe(true);
    expect(mustEnableTwoFactor(at("production"), { ...admin, twoFactor: true })).toBe(false);
    expect(mustEnableTwoFactor(at("test"), admin)).toBe(false);
  });
});

describe("password guessing", () => {
  it("counts only failures against the account", async () => {
    const address = "limita@example.com";
    await saveAdmin(db, address, password);
    for (let attempt = 0; attempt < loginAccountRule.limit - 1; attempt += 1) {
      await signIn(undefined, "gresit", address);
    }
    expect("user" in (await signIn(undefined, password, address))).toBe(true);
    expect("user" in (await signIn(undefined, password, address))).toBe(true);
    await signIn(undefined, "gresit", address);
    expect(await signIn(undefined, password, address)).toEqual({ failure: "rate-limited" });
  }, 60_000);
});

describe("audit log", () => {
  it("cannot be changed or erased", async () => {
    await recordAudit(db, await adminId(), "login");
    await expect(db.delete(auditLogs)).rejects.toThrow();
    await expect(db.update(auditLogs).set({ action: "x" })).rejects.toThrow();
    await expect(db.execute(sql`truncate audit_logs`)).rejects.toThrow();
  });

  it("survives the removal of an account", async () => {
    await saveAdmin(db, "plecat@example.com", password);
    await recordAudit(db, await adminId("plecat@example.com"), "logout");
    expect(await removeAdmin(db, "plecat@example.com")).toBe(true);
    expect((await recentAudit(db))[0]).toMatchObject({ action: "logout", email: null });
  });
});

describe("runtime database role", () => {
  it("can run the site but cannot change the schema or erase the log", async () => {
    await expect(prepareRuntimeRole(db, "x'; drop table leads; --")).rejects.toThrow();
    const strong = "a1".repeat(16);
    await prepareRuntimeRole(db, strong);
    await prepareRuntimeRole(db, strong);
    await db.execute(sql.raw(`set role ${runtimeRole}`));
    try {
      expect("failure" in (await signIn(undefined, "gresit"))).toBe(true);
      const token = await openSession(db, await adminId(), "Chrome");
      expect(await findSession(db, token)).not.toBeNull();
      await signOut(db, token);
      const forbidden = [
        "delete from audit_logs",
        "delete from leads",
        "drop table leads",
        "create table altceva (id int)",
        "alter table audit_logs disable trigger all",
      ];
      for (const statement of forbidden) {
        await expect(db.execute(sql.raw(statement)), statement).rejects.toThrow();
      }
    } finally {
      await db.execute(sql.raw("reset role"));
    }
  });
});
