import path from "node:path";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { prepareRuntimeRole } from "../src/db/runtime-role";
import { runScript, withDatabase } from "./shared";

runScript(async () => {
  const runtimePassword = process.env.APP_DATABASE_PASSWORD;
  await withDatabase(async (db) => {
    await migrate(db, { migrationsFolder: path.resolve("drizzle") });
    if (runtimePassword) await prepareRuntimeRole(db, runtimePassword);
  });
  console.log("Migrations applied");
});
