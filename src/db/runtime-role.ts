import { sql } from "drizzle-orm";
import type { Database } from "./client";

export const runtimeRole = "site_app";

const grants = {
  "select, insert, update": ["leads", "site_settings"],
  "select, insert, update, delete": [
    "rate_limits",
    "admin_users",
    "admin_sessions",
    "admin_recovery_codes",
  ],
  "select, insert": ["audit_logs"],
};

export async function prepareRuntimeRole(db: Database, password: string): Promise<void> {
  if (!/^[A-Za-z0-9]{24,}$/.test(password)) {
    throw new Error("APP_DATABASE_PASSWORD needs at least 24 letters and digits");
  }
  await db.transaction(async (tx) => {
    await tx.execute(
      sql.raw(`do $$ begin
        if not exists (select from pg_roles where rolname = '${runtimeRole}') then
          create role ${runtimeRole};
        end if;
      end $$`),
    );
    await tx.execute(
      sql.raw(
        `alter role ${runtimeRole} with login nosuperuser nocreatedb nocreaterole noreplication nobypassrls connection limit 40 password '${password}'`,
      ),
    );
    await tx.execute(sql.raw("revoke create on schema public from public"));
    await tx.execute(sql.raw(`revoke all on all tables in schema public from ${runtimeRole}`));
    await tx.execute(sql.raw(`grant usage on schema public to ${runtimeRole}`));
    for (const [privileges, tables] of Object.entries(grants)) {
      await tx.execute(sql.raw(`grant ${privileges} on ${tables.join(", ")} to ${runtimeRole}`));
    }
  });
}
