import { randomInt } from "node:crypto";
import { and, eq, isNotNull, isNull, lt, or } from "drizzle-orm";
import { renderSVG } from "uqr";
import { brand } from "@/config/brand";
import type { Database } from "@/db/client";
import { adminRecoveryCodes, adminUsers } from "@/db/schema";
import { seal, unseal } from "@/lib/security/secret-box";
import { hashToken, type AdminUser } from "./accounts";
import { createTotpSecret, matchingStep, totpUri } from "./totp";

const recoveryAlphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
const recoveryCount = 10;

export type SecondFactor = "code" | "recovery";

const compactCode = (code: string) => code.toUpperCase().replace(/[^A-Z0-9]/g, "");

function createRecoveryCode(): string {
  const text = Array.from(
    { length: 12 },
    () => recoveryAlphabet[randomInt(recoveryAlphabet.length)],
  );
  return [text.slice(0, 4), text.slice(4, 8), text.slice(8)].map((part) => part.join("")).join("-");
}

export async function startTwoFactor(
  db: Database,
  key: string,
  admin: { id: string; email: string },
): Promise<{ secret: string; qr: string } | null> {
  const secret = createTotpSecret();
  const rows = await db
    .update(adminUsers)
    .set({ totpSecret: seal(secret, key, admin.id), totpLastStep: null })
    .where(and(eq(adminUsers.id, admin.id), isNull(adminUsers.totpEnabledAt)))
    .returning({ id: adminUsers.id });
  if (rows.length === 0) return null;
  const svg = renderSVG(totpUri(secret, brand.name, admin.email), { border: 2 });
  return { secret, qr: `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}` };
}

async function acceptTotp(
  db: Database,
  key: string,
  user: AdminUser,
  code: string,
  now: number,
): Promise<boolean> {
  if (!user.totpSecret) return false;
  const step = matchingStep(unseal(user.totpSecret, key, user.id), code, now);
  if (step === null) return false;
  const rows = await db
    .update(adminUsers)
    .set({ totpLastStep: step })
    .where(
      and(
        eq(adminUsers.id, user.id),
        eq(adminUsers.totpSecret, user.totpSecret),
        or(isNull(adminUsers.totpLastStep), lt(adminUsers.totpLastStep, step)),
      ),
    )
    .returning({ id: adminUsers.id });
  return rows.length > 0;
}

export async function confirmTwoFactor(
  db: Database,
  key: string,
  adminId: string,
  code: string,
  now = Date.now(),
): Promise<string[] | null> {
  const codes = Array.from({ length: recoveryCount }, createRecoveryCode);
  return db.transaction(async (transaction) => {
    const tx = transaction as unknown as Database;
    const [user] = await tx
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.id, adminId))
      .for("update");
    if (!user || user.totpEnabledAt || !(await acceptTotp(tx, key, user, code.trim(), now))) {
      return null;
    }
    await tx
      .update(adminUsers)
      .set({ totpEnabledAt: new Date(now) })
      .where(eq(adminUsers.id, adminId));
    await tx.delete(adminRecoveryCodes).where(eq(adminRecoveryCodes.adminId, adminId));
    await tx
      .insert(adminRecoveryCodes)
      .values(codes.map((item) => ({ adminId, codeHash: hashToken(compactCode(item)) })));
    return codes;
  });
}

export async function acceptSecondFactor(
  db: Database,
  key: string,
  user: AdminUser,
  code: string,
  now = Date.now(),
): Promise<SecondFactor | null> {
  if (/^\s*\d{3}\s?\d{3}\s*$/.test(code)) {
    return (await acceptTotp(db, key, user, code.replace(/\s/g, ""), now)) ? "code" : null;
  }
  const rows = await db
    .delete(adminRecoveryCodes)
    .where(
      and(
        eq(adminRecoveryCodes.adminId, user.id),
        eq(adminRecoveryCodes.codeHash, hashToken(compactCode(code))),
      ),
    )
    .returning({ adminId: adminRecoveryCodes.adminId });
  return rows.length > 0 ? "recovery" : null;
}

export async function disableTwoFactor(db: Database, adminId: string): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .update(adminUsers)
      .set({ totpSecret: null, totpEnabledAt: null, totpLastStep: null })
      .where(and(eq(adminUsers.id, adminId), isNotNull(adminUsers.totpEnabledAt)));
    await tx.delete(adminRecoveryCodes).where(eq(adminRecoveryCodes.adminId, adminId));
  });
}

export function recoveryCodesLeft(db: Database, adminId: string): Promise<number> {
  return db.$count(adminRecoveryCodes, eq(adminRecoveryCodes.adminId, adminId));
}
