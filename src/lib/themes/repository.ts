import { eq } from "drizzle-orm";
import type { Database } from "@/db/client";
import { auditLogs, siteSettings } from "@/db/schema";
import { applyThemeUpdate, normalizeTheme, type ThemeState, type ThemeUpdate } from "./state";

const settingKey = "site_theme";

export type SavedTheme = ThemeState & { updatedAt: Date | null };

export async function readTheme(db: Database): Promise<SavedTheme> {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.key, settingKey));
  return { ...normalizeTheme(row?.content), updatedAt: row?.updatedAt ?? null };
}

export async function saveTheme(
  db: Database,
  adminId: string,
  update: ThemeUpdate,
): Promise<SavedTheme> {
  return db.transaction(async (tx) => {
    await tx
      .insert(siteSettings)
      .values({ key: settingKey, content: {} })
      .onConflictDoNothing({ target: siteSettings.key });
    const [row] = await tx
      .select()
      .from(siteSettings)
      .where(eq(siteSettings.key, settingKey))
      .for("update");
    const before = normalizeTheme(row?.content);
    const after = applyThemeUpdate(row?.content, update);
    const updatedAt = new Date();
    await tx
      .update(siteSettings)
      .set({ content: after, updatedAt })
      .where(eq(siteSettings.key, settingKey));
    await tx.insert(auditLogs).values({
      adminId,
      action: `site_theme: ${before.active} -> ${after.active}`,
      details: {
        oldOptions: before.options[before.active] ?? {},
        newOptions: after.options[after.active] ?? {},
      },
    });
    return { ...after, updatedAt };
  });
}
