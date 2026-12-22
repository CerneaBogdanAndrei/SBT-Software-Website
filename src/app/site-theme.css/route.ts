import { createHash } from "node:crypto";
import { getDatabase } from "@/db/client";
import { getEnv } from "@/lib/env";
import { errorCode, logger } from "@/lib/logger";
import { loadTheme } from "@/lib/themes/cache";
import { themeCss } from "@/lib/themes/css";
import { readTheme } from "@/lib/themes/repository";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const theme = await loadTheme(
    async () => readTheme(getDatabase(getEnv().DATABASE_URL)),
    (error) => logger.error({ event: "theme_read_failed", code: errorCode(error) }),
  );
  const body = themeCss(theme);
  const etag = `"${createHash("sha256").update(body).digest("base64url").slice(0, 27)}"`;
  const headers = {
    "Content-Type": "text/css; charset=utf-8",
    "Cache-Control": "no-cache",
    ETag: etag,
  };
  const known = request.headers.get("if-none-match")?.replace(/^W\//, "");
  return known === etag
    ? new Response(null, { status: 304, headers })
    : new Response(body, { headers });
}
