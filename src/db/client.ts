import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

export function createDatabase(url: string, maxConnections = 10) {
  const client = postgres(url, {
    max: maxConnections,
    connect_timeout: 5,
    idle_timeout: 30,
    onnotice: () => undefined,
  });
  return { db: drizzle(client, { schema }) as Database, close: () => client.end({ timeout: 5 }) };
}

let shared: Database | null = null;

export function getDatabase(url: string | undefined): Database {
  if (!url) throw new Error("DATABASE_URL is not configured");
  shared ??= createDatabase(url).db;
  return shared;
}
