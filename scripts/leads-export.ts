import { mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { toCsv } from "../src/lib/leads/csv";
import { listLeads } from "../src/lib/leads/repository";
import { runScript, withDatabase } from "./shared";

runScript(async () => {
  const rows = await withDatabase(listLeads);
  const csv = toCsv(rows, [
    "id",
    "createdAt",
    "status",
    "service",
    "name",
    "phone",
    "email",
    "company",
    "message",
    "sourcePath",
    "utmSource",
    "utmMedium",
    "utmCampaign",
    "utmTerm",
    "utmContent",
    "notificationStatus",
  ]);
  const target = path.resolve(process.argv[2] ?? `exports/leads-${Date.now()}.csv`);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, csv, { mode: 0o600 });
  console.log(`Exported ${rows.length} leads to ${target}`);
});
