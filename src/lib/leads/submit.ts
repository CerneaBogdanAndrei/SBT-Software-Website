import type { Database } from "@/db/client";
import type { Lead } from "@/db/schema";
import type { TurnstileOutcome } from "@/lib/security/turnstile";
import { insertLead } from "./repository";
import { fieldErrorsFrom, leadRequestSchema, type FieldErrors } from "./schema";

export const minimumFillMs = 3000;

export type SubmitResult =
  | { kind: "accepted"; lead: Lead | null }
  | { kind: "invalid"; errors: FieldErrors }
  | { kind: "too-fast" }
  | { kind: "rate-limited" }
  | { kind: "challenge-failed" }
  | { kind: "unavailable" };

type Dependencies = {
  db: Database;
  allowRequest: () => Promise<boolean>;
  verifyChallenge: (token: string | undefined) => Promise<TurnstileOutcome>;
};

export async function submitLead(payload: unknown, deps: Dependencies): Promise<SubmitResult> {
  const parsed = leadRequestSchema.safeParse(payload);
  if (!parsed.success) return { kind: "invalid", errors: fieldErrorsFrom(parsed.error) };
  const { website, elapsedMs, turnstileToken, ...lead } = parsed.data;
  if (!(await deps.allowRequest())) return { kind: "rate-limited" };
  if (website !== "") {
    await insertLead(deps.db, { ...lead, status: "spam", notificationStatus: "skipped" });
    return { kind: "accepted", lead: null };
  }
  if (elapsedMs < minimumFillMs) return { kind: "too-fast" };
  const challenge = await deps.verifyChallenge(turnstileToken);
  if (challenge === "rejected") return { kind: "challenge-failed" };
  if (challenge === "unavailable") return { kind: "unavailable" };
  return { kind: "accepted", lead: await insertLead(deps.db, lead) };
}
