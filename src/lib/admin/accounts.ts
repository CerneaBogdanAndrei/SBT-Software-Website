import { createHash, randomBytes } from "node:crypto";
import { and, desc, eq, gt, lt, ne, or } from "drizzle-orm";
import type { Database } from "@/db/client";
import { adminRecoveryCodes, adminSessions, adminUsers } from "@/db/schema";
import { hashPassword, needsRehash, verifyPassword } from "./password";

export const sessionHours = 12;
export const idleMinutes = 60;
const touchMs = 60_000;

export type Admin = { id: string; email: string; twoFactor: boolean };
export type AdminUser = typeof adminUsers.$inferSelect;

export const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const normalizeEmail = (email: string) => email.trim().toLowerCase();

export async function saveAdmin(db: Database, email: string, password: string): Promise<void> {
  const passwordHash = await hashPassword(password);
  await db.transaction(async (tx) => {
    const [admin] = await tx
      .insert(adminUsers)
      .values({ email: normalizeEmail(email), passwordHash })
      .onConflictDoUpdate({ target: adminUsers.email, set: { passwordHash } })
      .returning({ id: adminUsers.id });
    if (admin) await tx.delete(adminSessions).where(eq(adminSessions.adminId, admin.id));
  });
}

export async function removeAdmin(db: Database, email: string): Promise<boolean> {
  const rows = await db
    .delete(adminUsers)
    .where(eq(adminUsers.email, normalizeEmail(email)))
    .returning({ id: adminUsers.id });
  return rows.length > 0;
}

export async function resetTwoFactor(db: Database, email: string): Promise<boolean> {
  return db.transaction(async (tx) => {
    const [admin] = await tx
      .update(adminUsers)
      .set({ totpSecret: null, totpEnabledAt: null, totpLastStep: null })
      .where(eq(adminUsers.email, normalizeEmail(email)))
      .returning({ id: adminUsers.id });
    if (!admin) return false;
    await tx.delete(adminRecoveryCodes).where(eq(adminRecoveryCodes.adminId, admin.id));
    await tx.delete(adminSessions).where(eq(adminSessions.adminId, admin.id));
    return true;
  });
}

export async function checkPassword(
  db: Database,
  email: string,
  password: string,
): Promise<{ user: AdminUser | null; correct: boolean }> {
  const [user = null] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, normalizeEmail(email)));
  const correct = await verifyPassword(password, user?.passwordHash ?? null);
  if (user && correct && needsRehash(user.passwordHash)) {
    await db
      .update(adminUsers)
      .set({ passwordHash: await hashPassword(password) })
      .where(and(eq(adminUsers.id, user.id), eq(adminUsers.passwordHash, user.passwordHash)));
  }
  return { user, correct };
}

export async function changePassword(
  db: Database,
  adminId: string,
  password: string,
): Promise<void> {
  const passwordHash = await hashPassword(password);
  await db.transaction(async (tx) => {
    await tx.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.id, adminId));
    await tx.delete(adminSessions).where(eq(adminSessions.adminId, adminId));
  });
}

export function describeDevice(userAgent: string | null): string {
  const agent = userAgent ?? "";
  const pick = (names: [RegExp, string][]) => names.find(([pattern]) => pattern.test(agent))?.[1];
  const browser = pick([
    [/Edg\//, "Edge"],
    [/OPR\//, "Opera"],
    [/Firefox\//, "Firefox"],
    [/Chrome\//, "Chrome"],
    [/Safari\//, "Safari"],
  ]);
  const system = pick([
    [/iPhone|iPad/, "iOS"],
    [/Android/, "Android"],
    [/Windows/, "Windows"],
    [/Mac OS X/, "macOS"],
    [/Linux/, "Linux"],
  ]);
  return [browser, system].filter(Boolean).join(", ") || "Dispozitiv necunoscut";
}

const idleSince = (now: Date) => new Date(now.getTime() - idleMinutes * 60_000);

export async function openSession(
  db: Database,
  adminId: string,
  device: string,
  now = new Date(),
): Promise<string> {
  const token = randomBytes(32).toString("base64url");
  await db
    .delete(adminSessions)
    .where(or(lt(adminSessions.expiresAt, now), lt(adminSessions.lastSeenAt, idleSince(now))));
  await db.insert(adminSessions).values({
    tokenHash: hashToken(token),
    adminId,
    device,
    createdAt: now,
    lastSeenAt: now,
    expiresAt: new Date(now.getTime() + sessionHours * 3_600_000),
  });
  return token;
}

export async function findSession(
  db: Database,
  token: string | undefined,
  now = new Date(),
): Promise<Admin | null> {
  if (!token) return null;
  const tokenHash = hashToken(token);
  const [row] = await db
    .select({
      id: adminUsers.id,
      email: adminUsers.email,
      totpEnabledAt: adminUsers.totpEnabledAt,
      lastSeenAt: adminSessions.lastSeenAt,
    })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminId, adminUsers.id))
    .where(
      and(
        eq(adminSessions.tokenHash, tokenHash),
        gt(adminSessions.expiresAt, now),
        gt(adminSessions.lastSeenAt, idleSince(now)),
      ),
    );
  if (!row) return null;
  if (now.getTime() - row.lastSeenAt.getTime() > touchMs) {
    await db
      .update(adminSessions)
      .set({ lastSeenAt: now })
      .where(eq(adminSessions.tokenHash, tokenHash));
  }
  return { id: row.id, email: row.email, twoFactor: row.totpEnabledAt !== null };
}

export async function signOut(db: Database, token: string | undefined): Promise<void> {
  if (token) await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)));
}

export async function listSessions(
  db: Database,
  adminId: string,
  token: string | undefined,
  now = new Date(),
) {
  const rows = await db
    .select()
    .from(adminSessions)
    .where(
      and(
        eq(adminSessions.adminId, adminId),
        gt(adminSessions.expiresAt, now),
        gt(adminSessions.lastSeenAt, idleSince(now)),
      ),
    )
    .orderBy(desc(adminSessions.lastSeenAt));
  const current = token ? hashToken(token) : null;
  return rows.map((row) => ({
    device: row.device,
    createdAt: row.createdAt,
    lastSeenAt: row.lastSeenAt,
    current: row.tokenHash === current,
  }));
}

export type SessionSummary = Awaited<ReturnType<typeof listSessions>>[number];

export async function closeOtherSessions(
  db: Database,
  adminId: string,
  token: string | undefined,
): Promise<number> {
  const rows = await db
    .delete(adminSessions)
    .where(
      and(eq(adminSessions.adminId, adminId), ne(adminSessions.tokenHash, hashToken(token ?? ""))),
    )
    .returning({ adminId: adminSessions.adminId });
  return rows.length;
}
