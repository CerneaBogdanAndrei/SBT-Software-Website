type SafeValue = string | number | boolean | null;
type LogFields = {
  event: string;
  leadId?: string;
  code?: string;
  status?: number;
  count?: number;
  page?: string;
  service?: string;
  directive?: string;
  blocked?: string;
};

function write(level: "info" | "warn" | "error", fields: LogFields) {
  const entry: Record<string, SafeValue> = { time: new Date().toISOString(), level };
  for (const [key, value] of Object.entries(fields)) {
    if (value !== undefined) entry[key] = value;
  }
  process.stdout.write(`${JSON.stringify(entry)}\n`);
}

export const logger = {
  info: (fields: LogFields) => write("info", fields),
  warn: (fields: LogFields) => write("warn", fields),
  error: (fields: LogFields) => write("error", fields),
};

export function errorCode(error: unknown): string {
  if (error && typeof error === "object") {
    if ("code" in error && typeof error.code === "string") return error.code;
    if ("cause" in error && error.cause) return errorCode(error.cause);
    if ("name" in error && typeof error.name === "string") return error.name;
  }
  return "unknown";
}
