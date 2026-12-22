import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { getEnv } from "./lib/env";

export function verifyRuntime(): void {
  const env = getEnv();
  const buildInfo = path.join(process.cwd(), "build-info.json");
  if (env.SITE_ENV !== "production" || !existsSync(buildInfo)) return;
  const { fixtures } = JSON.parse(readFileSync(buildInfo, "utf8")) as { fixtures: boolean };
  if (fixtures) throw new Error("A build made with test fixtures cannot run in production");
}
