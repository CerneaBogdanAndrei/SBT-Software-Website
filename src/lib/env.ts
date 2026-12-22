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
  "SMTP_URL",
  "MAIL_FROM",
  "LEADS_NOTIFY_TO",
  "TURNSTILE_SECRET_KEY",
  "NEXT_PUBLIC_TURNSTILE_SITE_KEY",
] as const;

const envSchema = baseSchema.superRefine((env, context) => {
  if (env.RATE_LIMIT_SECRET && env.RATE_LIMIT_SECRET.length < 32) {
    context.addIssue({
      code: "custom",
      path: ["RATE_LIMIT_SECRET"],
      message: "must have at least 32 characters",
    });
  }
  if (env.SITE_ENV !== "production") return;
  for (const key of requiredInProduction) {
    if (!env[key]) {
      context.addIssue({ code: "custom", path: [key], message: "is required in production" });
    }
  }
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

export function rateLimitSecret(env: Env): string {
  return env.RATE_LIMIT_SECRET ?? "development-only-rate-limit-secret";
}
