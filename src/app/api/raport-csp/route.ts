import { logger } from "@/lib/logger";
import { createBurstGate, readCspReport } from "@/lib/security/csp-report";
import { BodyTooLargeError, readJsonBody } from "@/lib/security/request";

const allowLog = createBurstGate(30, 60_000);

const empty = (status: number) =>
  new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  if (!allowLog()) return empty(204);
  if (!request.headers.get("content-type")?.startsWith("application/csp-report")) {
    return empty(415);
  }
  try {
    const report = readCspReport(await readJsonBody(request, 8 * 1024));
    if (report) logger.warn({ event: "csp_violation", ...report });
    return empty(204);
  } catch (error) {
    return empty(error instanceof BodyTooLargeError ? 413 : 400);
  }
}
