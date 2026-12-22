export class AdminError extends Error {
  constructor(readonly code: string) {
    super(code);
  }
}

const messages: Record<string, string> = {
  "wrong-credentials": "Emailul sau parola nu sunt corecte.",
  "rate-limited": "Prea multe încercări. Așteaptă un timp și încearcă din nou.",
  "signed-out": "Sesiunea a expirat. Autentifică-te din nou.",
};

export function adminErrorMessage(error: unknown): string {
  const known = error instanceof AdminError ? messages[error.code] : undefined;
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
  const data = (await response.json().catch(() => ({}))) as { code?: string };
  if (!response.ok) throw new AdminError(data.code ?? "unavailable");
  return data as Result;
}
