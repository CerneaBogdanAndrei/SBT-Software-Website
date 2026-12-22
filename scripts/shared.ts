import { createDatabase, type Database } from "../src/db/client";

export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

export async function withDatabase<Result>(
  task: (db: Database) => Promise<Result>,
): Promise<Result> {
  const { db, close } = createDatabase(requireEnv("DATABASE_URL"), 1);
  try {
    return await task(db);
  } finally {
    await close();
  }
}

export function runScript(task: () => Promise<void>): void {
  task().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Script failed");
    process.exitCode = 1;
  });
}
