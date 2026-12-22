import { adminReply, adminRoute, maxAdminBodyBytes } from "@/lib/admin/route";
import { readJsonBody } from "@/lib/security/request";
import { rememberTheme } from "@/lib/themes/cache";
import { readTheme, saveTheme } from "@/lib/themes/repository";
import { themeUpdateSchema } from "@/lib/themes/state";

export function GET(request: Request) {
  return adminRoute(request, async ({ db }) => adminReply(200, await readTheme(db)));
}

export function PUT(request: Request) {
  return adminRoute(request, async ({ db, admin }) => {
    const update = themeUpdateSchema.safeParse(await readJsonBody(request, maxAdminBodyBytes));
    if (!update.success) return adminReply(400, { code: "invalid" });
    const saved = await saveTheme(db, admin.id, update.data);
    rememberTheme({ active: saved.active, options: saved.options });
    return adminReply(200, saved);
  });
}
