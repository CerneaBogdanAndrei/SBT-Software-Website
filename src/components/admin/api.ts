export class AdminError extends Error {
  constructor(
    readonly code: string,
    readonly detail?: string,
  ) {
    super(code);
  }
}

const messages: Record<string, string> = {
  "wrong-credentials": "Emailul sau parola nu sunt corecte.",
  "rate-limited": "Prea multe încercări. Așteaptă un timp și încearcă din nou.",
  "wrong-code": "Codul nu este corect sau a fost deja folosit.",
  "code-required": "Scrie și codul din aplicația de autentificare.",
  "two-factor-required": "Pornește mai întâi verificarea în doi pași.",
  "signed-out": "Sesiunea a expirat. Autentifică-te din nou.",
};

export function adminErrorMessage(error: unknown): string {
  const known = error instanceof AdminError ? (error.detail ?? messages[error.code]) : undefined;
  return known ?? "Serverul nu a răspuns. Încearcă din nou.";
}

export async function adminFetch<Result>(
  path: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  body?: unknown,
): Promise<Result> {
  const response = await fetch(`/api/admin/${path}`, {
    method,
    cache: "no-store",
    ...(body === undefined
      ? {}
      : { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }),
  });
  const data = (await response.json().catch(() => ({}))) as { code?: string; message?: string };
  if (!response.ok) throw new AdminError(data.code ?? "unavailable", data.message);
  return data as Result;
}
