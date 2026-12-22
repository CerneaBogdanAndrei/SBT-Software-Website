"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input, Select, Textarea } from "@/components/ui/fields";
import type { PageId } from "@/config/pages";
import { isServiceId, serviceIds, services, type ServiceId } from "@/config/services";
import { rememberCampaign } from "@/lib/analytics/campaign";
import { track } from "@/lib/analytics/events";
import { formatPhone, telHref } from "@/lib/contact-links";
import type { FieldErrors, LeadFieldName } from "@/lib/leads/schema";
import { useTurnstile } from "./use-turnstile";

type LeadFormProps = {
  page: PageId;
  sourcePath: string;
  service: ServiceId | null;
  contact: { phone: string | null; email: string | null };
  messageLabel?: string;
  messageHint?: string;
  submitLabel?: string;
  prefill?: { message: string; onMessageChange: (message: string) => void };
};

type Status = "idle" | "sending" | "sent";

const fieldOrder: LeadFieldName[] = ["name", "phone", "service", "message", "email", "company"];

const failureMessages: Record<string, string> = {
  "too-fast": "Formularul a fost trimis prea repede. Așteaptă câteva secunde și apasă din nou.",
  "rate-limited":
    "Ai trimis mai multe cereri într-un timp scurt. Încearcă din nou peste 10 minute.",
  "challenge-failed": "Verificarea anti-spam nu a reușit. Apasă din nou pe buton.",
};

const genericFailure = "Cererea nu a putut fi trimisă acum. Încearcă din nou peste câteva minute.";

function readFields(form: HTMLFormElement) {
  const data = new FormData(form);
  const text = (name: string) => String(data.get(name) ?? "");
  return {
    name: text("name"),
    phone: text("phone"),
    service: text("service"),
    message: text("message"),
    email: text("email").trim(),
    company: text("company"),
    website: text("website"),
  };
}

export function LeadForm({
  page,
  sourcePath,
  service,
  contact,
  messageLabel = "Ce ai nevoie?",
  messageHint = "Câteva propoziții sunt de ajuns.",
  submitLabel = "Trimite cererea",
  prefill,
}: LeadFormProps) {
  const prefix = useId();
  const resultRef = useRef<HTMLHeadingElement>(null);
  const alertRef = useRef<HTMLDivElement>(null);
  const mountedAt = useRef(0);
  const idempotencyKey = useRef("");
  const [status, setStatus] = useState<Status>("idle");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<string | null>(null);
  const { containerRef: challengeRef, ...turnstile } = useTurnstile();
  const idFor = (name: LeadFieldName) => `${prefix}-${name}`;

  useEffect(() => {
    mountedAt.current = performance.now();
    idempotencyKey.current = crypto.randomUUID();
  }, []);

  useEffect(() => {
    if (status === "sent") resultRef.current?.focus();
  }, [status]);

  useEffect(() => {
    if (failure) alertRef.current?.focus();
  }, [failure]);

  function showFieldErrors(next: FieldErrors) {
    setErrors(next);
    const first = fieldOrder.find((name) => next[name]);
    if (first) document.getElementById(idFor(first))?.focus();
  }

  function prepare() {
    void import("@/lib/leads/schema");
    void turnstile.start();
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;
    const fields = readFields(event.currentTarget);
    const selectedService = isServiceId(fields.service) ? fields.service : undefined;
    setFailure(null);
    setStatus("sending");
    try {
      const { fieldErrorsFrom, leadFieldsSchema } = await import("@/lib/leads/schema");
      const checked = leadFieldsSchema.safeParse(fields);
      if (!checked.success) {
        setStatus("idle");
        showFieldErrors(fieldErrorsFrom(checked.error));
        track("lead_submit_error", { page, service: selectedService });
        return;
      }
      setErrors({});
      if (turnstile.required && !turnstile.token) {
        void turnstile.start();
        setStatus("idle");
        setFailure(
          turnstile.failed
            ? "Verificarea anti-spam nu s-a putut încărca. Contactează-ne direct."
            : "Verificarea anti-spam nu s-a terminat. Așteaptă câteva secunde și apasă din nou.",
        );
        return;
      }
      const response = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          ...rememberCampaign(),
          idempotencyKey: idempotencyKey.current,
          sourcePath,
          elapsedMs: Math.round(performance.now() - mountedAt.current),
          turnstileToken: turnstile.token,
        }),
      });
      if (response.ok) {
        track("lead_submit_success", { page, service: selectedService });
        setStatus("sent");
        return;
      }
      const body = (await response.json().catch(() => ({}))) as {
        code?: string;
        errors?: FieldErrors;
      };
      setStatus("idle");
      turnstile.reset();
      if (body.errors && Object.keys(body.errors).length > 0) showFieldErrors(body.errors);
      else setFailure(failureMessages[body.code ?? ""] ?? genericFailure);
      track("lead_submit_error", { page, service: selectedService });
    } catch {
      setStatus("idle");
      setFailure(genericFailure);
      track("lead_submit_error", { page, service: selectedService });
    }
  }

  const directContact =
    contact.phone || contact.email ? (
      <p className="mt-2">
        Ne găsești și direct:{" "}
        {contact.phone ? (
          <a
            href={telHref(contact.phone)}
            data-event="call_click"
            data-page={page}
            className="font-bold underline underline-offset-4"
          >
            {formatPhone(contact.phone)}
          </a>
        ) : null}
        {contact.phone && contact.email ? " sau " : null}
        {contact.email ? (
          <a href={`mailto:${contact.email}`} className="font-bold underline underline-offset-4">
            {contact.email}
          </a>
        ) : null}
        .
      </p>
    ) : null;

  if (status === "sent") {
    return (
      <div role="status" className="rounded-lg bg-success-soft p-6 sm:p-8">
        <h3 ref={resultRef} tabIndex={-1} className="display-3 outline-none">
          Am primit cererea ta
        </h3>
        <p className="mt-3">
          O citim și te sunăm la numărul pe care l-ai lăsat. Dacă ai completat emailul, primești și
          o confirmare acolo.
        </p>
        {directContact}
      </div>
    );
  }

  return (
    <form
      method="post"
      action="/api/leads"
      noValidate
      onSubmit={handleSubmit}
      onFocus={prepare}
      className="grid gap-5"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id={idFor("name")}
          name="name"
          label="Nume"
          autoComplete="name"
          required
          maxLength={100}
          error={errors.name}
        />
        <Input
          id={idFor("phone")}
          name="phone"
          label="Telefon"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          required
          maxLength={30}
          error={errors.phone}
        />
      </div>
      {prefill ? (
        <input type="hidden" name="service" value={service ?? "altceva"} />
      ) : (
        <Select
          id={idFor("service")}
          name="service"
          label="Serviciu"
          required
          defaultValue={service ?? ""}
          error={errors.service}
          onChange={(event) => {
            if (isServiceId(event.target.value)) {
              track("service_select", { page, service: event.target.value });
            }
          }}
        >
          <option value="" disabled>
            Alege serviciul
          </option>
          {serviceIds.map((id) => (
            <option key={id} value={id}>
              {services[id].label}
            </option>
          ))}
        </Select>
      )}
      <Textarea
        id={idFor("message")}
        name="message"
        label={messageLabel}
        hint={messageHint}
        required
        maxLength={4000}
        error={errors.message}
        rows={prefill ? 9 : 5}
        value={prefill?.message}
        onChange={prefill ? (event) => prefill.onMessageChange(event.target.value) : undefined}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id={idFor("email")}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          optional
          maxLength={200}
          error={errors.email}
        />
        <Input
          id={idFor("company")}
          name="company"
          label="Firmă"
          autoComplete="organization"
          optional
          maxLength={150}
          error={errors.company}
        />
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor={`${prefix}-website`}>Nu completa acest câmp</label>
        <input
          id={`${prefix}-website`}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>
      <div ref={challengeRef} className="empty:hidden" />
      <div ref={alertRef} role="alert" tabIndex={-1} className="outline-none empty:hidden">
        {failure ? (
          <div className="rounded-md border border-error bg-error-soft p-4">
            <p className="font-bold text-error">{failure}</p>
            {directContact}
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <Button type="submit" loading={status === "sending"} className="sm:min-w-52">
          {status === "sending" ? "Se trimite…" : submitLabel}
        </Button>
        <p className="text-sm text-grey-700">
          Folosim datele doar ca să îți răspundem. Vezi{" "}
          <Link href="/confidentialitate" className="underline underline-offset-4">
            politica de confidențialitate
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
