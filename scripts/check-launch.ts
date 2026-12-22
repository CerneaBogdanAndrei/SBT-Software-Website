import { brand } from "../src/config/brand";
import { company } from "../src/config/company";
import { fixturesEnabled } from "../src/config/fixtures";
import { getLegalDocuments } from "../src/lib/content/collections";
import { findLaunchBlockers } from "../src/lib/launch";

const blockers = findLaunchBlockers(brand, company, getLegalDocuments(), fixturesEnabled);

if (blockers.length > 0) {
  console.error(`Lansarea este blocată de ${blockers.length} lucruri:`);
  for (const blocker of blockers) console.error(`- ${blocker}`);
  process.exitCode = 1;
} else {
  console.log("Datele obligatorii pentru lansare sunt complete.");
}
