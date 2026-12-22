import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getDatabase, type Database } from "@/db/client";
import { getEnv, isDeployed, type Env } from "@/lib/env";
import { errorCode, logger } from "@/lib/logger";
import {
  BodyTooLargeError,
  isAllowedOrigin,
  isForeignFetch,
  isJson,
  readJsonBody,
} from "@/lib/security/request";
import { findSession, sessionHours, type Admin } from "./accounts";

const maxAdminBodyBytes = 8 * 1024;

export function adminReply(status: number, body: Record<string, unknown>) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export const readAdminBody = (request: Request) =>
  isJson(request) ? readJsonBody(request, maxAdminBodyBytes) : Promise.resolve(null);

export const mustEnableTwoFactor = (env: Env, admin: Admin) => isDeployed(env) && !admin.twoFactor;

const cookieName = (env: Env) => (isDeployed(env) ? "__Host-admin" : "admin");

export async function sessionToken(env: Env): Promise<string | undefined> {
  return (await cookies()).get(cookieName(env))?.value;
}

export async function storeSessionToken(env: Env, token: string | null): Promise<void> {
  (await cookies()).set(cookieName(env), token ?? "", {
    httpOnly: true,
    sameSite: "strict",
    secure: isDeployed(env),
    path: "/",
    maxAge: token ? sessionHours * 3600 : 0,
  });
}

type Context = { env: Env; db: Database };

export async function publicAdminRoute(
  request: Request,
  handler: (context: Context) => Promise<Response>,
): Promise<Response> {
  try {
    const env = getEnv();
    const changes = request.method !== "GET";
    if (
      isForeignFetch(request.headers) ||
      (changes && !isAllowedOrigin(request.headers.get("origin"), env))
    ) {
      return adminReply(403, { code: "forbidden" });
    }
    return await handler({ env, db: getDatabase(env.DATABASE_URL) });
  } catch (error) {
    if (error instanceof BodyTooLargeError) return adminReply(413, { code: "too-large" });
    logger.error({ event: "admin_request_failed", code: errorCode(error) });
    return adminReply(503, { code: "unavailable" });
  }
}

export function adminRoute(
  request: Request,
  handler: (context: Context & { admin: Admin }) => Promise<Response>,
  { beforeTwoFactor = false } = {},
): Promise<Response> {
  return publicAdminRoute(request, async (context) => {
    const admin = await findSession(context.db, await sessionToken(context.env));
    if (!admin) return adminReply(401, { code: "signed-out" });
    if (!beforeTwoFactor && mustEnableTwoFactor(context.env, admin)) {
      return adminReply(403, { code: "two-factor-required" });
    }
    return handler({ ...context, admin });
  });
}
