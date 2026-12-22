import { z } from "zod";
import { serviceIds } from "@/config/services";
import { normalizeRomanianPhone } from "./phone";

z.config({ jitless: true });

const singleLine = (value: string) => !/[\r\n\u0000]/.test(value);

const optionalLine = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Folosește cel mult ${max} de caractere.`)
    .refine(singleLine, "Scrie pe un singur rând.")
    .optional()
    .transform((value) => (value ? value : null));

const campaignField = z
  .string()
  .trim()
  .max(120)
  .regex(/^[\p{L}\p{N} _.\-+]*$/u)
  .optional()
  .catch(undefined)
  .transform((value) => (value ? value : null));

export const leadFieldsSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Scrie numele tău.")
    .max(100, "Numele poate avea cel mult 100 de caractere.")
    .refine(singleLine, "Scrie numele pe un singur rând."),
  phone: z.string().transform((value, context) => {
    const normalized = normalizeRomanianPhone(value);
    if (normalized) return normalized;
    context.addIssue({
      code: "custom",
      message: value.trim()
        ? "Numărul nu pare corect. Exemplu: 07xx xxx xxx."
        : "Scrie numărul de telefon.",
    });
    return z.NEVER;
  }),
  service: z.enum(serviceIds, { error: "Alege un serviciu." }),
  message: z
    .string()
    .trim()
    .min(10, "Scrie câteva cuvinte despre ce ai nevoie, minimum 10 caractere.")
    .max(4000, "Mesajul poate avea cel mult 4000 de caractere.")
    .refine((value) => !value.includes("\u0000"), "Mesajul conține un caracter nepermis."),
  email: z
    .union([z.literal(""), z.email("Adresa de email nu pare corectă.").max(200)])
    .optional()
    .transform((value) => (value ? value : null)),
  company: optionalLine(150),
});

export const leadRequestSchema = leadFieldsSchema.extend({
  idempotencyKey: z.uuid(),
  sourcePath: z
    .string()
    .max(200)
    .regex(/^\/[a-z0-9\-/]*$/)
    .catch("/"),
  utmSource: campaignField,
  utmMedium: campaignField,
  utmCampaign: campaignField,
  utmTerm: campaignField,
  utmContent: campaignField,
  website: z.string().max(500).optional().default(""),
  elapsedMs: z.number().nonnegative(),
  turnstileToken: z.string().max(4096).optional(),
});

export type LeadFields = z.output<typeof leadFieldsSchema>;
export type LeadRequest = z.output<typeof leadRequestSchema>;
export type LeadFieldName = keyof LeadFields;
export type FieldErrors = Partial<Record<LeadFieldName, string>>;

export function fieldErrorsFrom(error: z.ZodError): FieldErrors {
  const errors: FieldErrors = {};
  for (const issue of error.issues) {
    const name = issue.path[0];
    if (typeof name === "string" && name in leadFieldsSchema.shape) {
      errors[name as LeadFieldName] ??= issue.message;
    }
  }
  return errors;
}
