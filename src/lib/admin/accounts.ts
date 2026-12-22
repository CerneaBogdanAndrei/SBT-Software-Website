import { createHash, randomBytes } from "node:crypto";
import { and, eq, gt, lt } from "drizzle-orm";
import type { Database } from "@/db/client";
import { adminSessions, adminUsers } from "@/db/schema";
import { hashPassword, verifyPassword } from "./password";

export const sessionHours = 12;

export type Admin = { id: string; email: string };

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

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

export async function signIn(
  db: Database,
  email: string,
  password: string,
  now = new Date(),
): Promise<{ admin: Admin; token: string } | null> {
  const [user] = await db
    .select()
    .from(adminUsers)
    .where(eq(adminUsers.email, normalizeEmail(email)));
  if (!(await verifyPassword(password, user?.passwordHash ?? null)) || !user) return null;
  const token = randomBytes(32).toString("base64url");
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, now));
  await db.insert(adminSessions).values({
    tokenHash: hashToken(token),
    adminId: user.id,
    expiresAt: new Date(now.getTime() + sessionHours * 3_600_000),
  });
  return { admin: { id: user.id, email: user.email }, token };
}

export async function findSession(
  db: Database,
  token: string | undefined,
  now = new Date(),
): Promise<Admin | null> {
  if (!token) return null;
  const [row] = await db
    .select({ id: adminUsers.id, email: adminUsers.email })
    .from(adminSessions)
    .innerJoin(adminUsers, eq(adminSessions.adminId, adminUsers.id))
    .where(and(eq(adminSessions.tokenHash, hashToken(token)), gt(adminSessions.expiresAt, now)));
  return row ?? null;
}

export async function signOut(db: Database, token: string | undefined): Promise<void> {
  if (token) await db.delete(adminSessions).where(eq(adminSessions.tokenHash, hashToken(token)));
}
