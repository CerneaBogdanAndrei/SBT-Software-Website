import { existsSync } from "node:fs";
import path from "node:path";
import EmbeddedPostgres from "embedded-postgres";
import { migrate } from "drizzle-orm/postgres-js/migrator";
import { createDatabase } from "../src/db/client";
import { runScript } from "./shared";

runScript(async () => {
  const port = Number(process.env.LOCAL_DB_PORT ?? 5432);
  const databaseDir = path.resolve(process.env.LOCAL_DB_DIR ?? ".data/postgres");
  const server = new EmbeddedPostgres({
    databaseDir,
    port,
    user: "postgres",
    password: "postgres",
    persistent: true,
    initdbFlags: ["--encoding=UTF8", "--locale=C"],
    onLog: () => undefined,
  });
  if (!existsSync(path.join(databaseDir, "PG_VERSION"))) await server.initialise();
  await server.start();
  const url = `postgres://postgres:postgres@127.0.0.1:${port}/postgres`;
  const { db, close } = createDatabase(url, 1);
  await migrate(db, { migrationsFolder: "drizzle" });
  await close();
  console.log(`Local database ready on ${url}`);
  const stop = () => void server.stop().then(() => process.exit(0));
  process.on("SIGINT", stop);
  process.on("SIGTERM", stop);
});
