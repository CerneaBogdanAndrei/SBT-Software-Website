import path from "node:path";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { runScript, withDatabase } from "./shared";

runScript(async () => {
  await withDatabase((db) => migrate(db, { migrationsFolder: path.resolve("drizzle") }));
  console.log("Migrations applied");
});
