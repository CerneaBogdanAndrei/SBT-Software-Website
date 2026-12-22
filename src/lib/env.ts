import { z } from "zod";

const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const baseSchema = z.object({
  SITE_ENV: z.enum(["development", "test", "staging", "production"]).default("development"),
  DATABASE_URL: optionalText,
  RATE_LIMIT_SECRET: optionalText,
  ADMIN_ENCRYPTION_KEY: optionalText,
  SMTP_URL: optionalText,
  MAIL_FROM: optionalText,
  LEADS_NOTIFY_TO: optionalText,
  TURNSTILE_SECRET_KEY: optionalText,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalText,
  TRUSTED_PROXY_HOPS: z.coerce.number().int().min(0).max(5).default(1),
  ALLOWED_ORIGINS: optionalText,
  SITE_FIXTURES: optionalText,
});

const requiredInProduction = [
  "DATABASE_URL",
  "RATE_LIMIT_SECRET",
  "ADMIN_ENCRYPTION_KEY",
  "SMTP_URL",
  "MAIL_FROM",
  "LEADS_NOTIFY_TO",
  "TURNSTILE_SECRET_KEY",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
] as const;

const requiredInStaging = ["DATABASE_URL", "RATE_LIMIT_SECRET", "ADMIN_ENCRYPTION_KEY"] as const;

const secretNames = ["RATE_LIMIT_SECRET", "ADMIN_ENCRYPTION_KEY"] as const;

export const isDeployed = (env: Pick<Env, "SITE_ENV">) =>
  env.SITE_ENV === "production" || env.SITE_ENV === "staging";

const envSchema = baseSchema.superRefine((env, context) => {
  const report = (key: string, message: string) =>
    context.addIssue({ code: "custom", path: [key], message });
  for (const key of secretNames) {
    const secret = env[key];
    if (secret && secret.length < 32) report(key, "must have at least 32 characters");
    if (secret && new Set(secret).size < 10) report(key, "must be random");
  }
  if (env.RATE_LIMIT_SECRET && env.RATE_LIMIT_SECRET === env.ADMIN_ENCRYPTION_KEY) {
    report("ADMIN_ENCRYPTION_KEY", "must differ from RATE_LIMIT_SECRET");
  }
  if (!isDeployed(env)) return;
  const required = env.SITE_ENV === "production" ? requiredInProduction : requiredInStaging;
  for (const key of required) {
    if (!env[key]) report(key, `is required in ${env.SITE_ENV}`);
  }
  for (const origin of env.ALLOWED_ORIGINS?.split(",") ?? []) {
    if (!origin.trim().startsWith("https://")) report("ALLOWED_ORIGINS", "must use https");
  }
  if (env.SITE_ENV !== "production") return;
  if (env.SITE_FIXTURES === "1") {
    context.addIssue({
      code: "custom",
      path: ["SITE_FIXTURES"],
      message: "must not be enabled in production",
    });
  }
});

export type Env = z.infer<typeof envSchema>;

export function parseEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  const problems = result.error.issues.map(
    (issue) => `${issue.path.map(String).join(".")} ${issue.message}`,
  );
  throw new Error(`Invalid environment: ${problems.join("; ")}`);
}

let cached: Env | null = null;

export function getEnv(): Env {
  cached ??= parseEnv({
    ...process.env,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  });
  return cached;
}

function secretOf(env: Env, key: (typeof secretNames)[number]): string {
  const secret = env[key];
  if (secret) return secret;
  if (isDeployed(env)) throw new Error(`${key} is required`);
  return `development-only-${key}`;
}

export const rateLimitSecret = (env: Env) => secretOf(env, "RATE_LIMIT_SECRET");

export const adminEncryptionKey = (env: Env) => secretOf(env, "ADMIN_ENCRYPTION_KEY");
