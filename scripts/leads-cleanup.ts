import { company } from "../src/config/company";
import { anonymizeLeadsBefore } from "../src/lib/leads/repository";
import { runScript, withDatabase } from "./shared";

runScript(async () => {
  const months = Number(process.env.LEAD_RETENTION_MONTHS ?? company.leadRetentionMonths.proposed);
  if (!Number.isInteger(months) || months < 1) throw new Error("Invalid retention period");
  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - months);
  const count = await withDatabase((db) => anonymizeLeadsBefore(db, cutoff));
  console.log(`Anonymized ${count} leads older than ${months} months`);
});
