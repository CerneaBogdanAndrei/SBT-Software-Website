"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import {
  checkTexts,
  describeValue,
  type CheckStatus,
  type SiteReport,
} from "@/lib/site-check/report";
import { useTurnstile } from "./use-turnstile";

const inputErrors: Record<string, string> = {
  "not-allowed": "Adresa nu poate fi verificată. Scrie una publică, de exemplu firma-ta.ro.",
  "not-found": "Nu am găsit niciun site la această adresă. Verifică dacă ai scris corect.",
};

const failureMessages: Record<string, string> = {
  unreachable: "Site-ul nu a răspuns. Poate fi oprit sau poate bloca verificările automate.",
  certificate:
    "Certificatul HTTPS nu este valid. Browserele afișează un avertisment, deci rezolvă întâi asta.",
  timeout: "Site-ul a răspuns prea încet și am oprit verificarea după 15 secunde.",
  "too-large": "Pagina este prea mare pentru verificarea automată.",
  "too-many-redirects": "Site-ul redirecționează de prea multe ori.",
  "not-html": "Adresa duce la un fișier, nu la o pagină.",
  "http-error": "Site-ul a răspuns cu o eroare. Verifică dacă pagina se deschide în browser.",
  "robots-disallowed": "Fișierul robots.txt al site-ului nu ne permite să îl verificăm.",
  busy: "Se fac deja mai multe verificări. Încearcă din nou peste câteva secunde.",
  "rate-limited":
    "Ai făcut mai multe verificări într-un timp scurt. Încearcă din nou peste 10 minute.",
  "challenge-failed": "Verificarea anti-spam nu a reușit. Apasă din nou pe buton.",
};

const genericFailure =
  "Verificarea nu a putut fi făcută acum. Încearcă din nou peste câteva minute.";

const statusLabels: Record<CheckStatus, string> = {
  pass: "Bine",
  warn: "De îmbunătățit",
  fail: "Problemă",
};

const statusClasses: Record<CheckStatus, string> = {
  pass: "bg-success-soft text-success",
  warn: "bg-accent text-ink",
  fail: "bg-error text-paper",
};

export function SiteCheckForm({ auditHref }: { auditHref: string }) {
  const { containerRef: challengeRef, ...turnstile } = useTurnstile();
  const reportRef = useRef<HTMLHeadingElement>(null);
  const [loading, setLoading] = useState(false);
  const [fieldError, setFieldError] = useState<string>();
  const [failure, setFailure] = useState<string | null>(null);
  const [report, setReport] = useState<SiteReport | null>(null);

  useEffect(() => {
    if (report) reportRef.current?.focus();
  }, [report]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const form = event.currentTarget;
    const url = String(new FormData(form).get("url") ?? "").trim();
    const showFieldError = (message: string) => {
      setFieldError(message);
      form.querySelector("input")?.focus();
    };
    setFieldError(undefined);
    setFailure(null);
    setReport(null);
    if (!url) return showFieldError("Scrie adresa site-ului.");
    if (turnstile.required && !turnstile.token) {
      void turnstile.start();
      return setFailure("Verificarea anti-spam nu s-a terminat. Așteaptă puțin și apasă din nou.");
    }
    setLoading(true);
    try {
      const response = await fetch("/api/verificare-site", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, turnstileToken: turnstile.token }),
      });
      const body = (await response.json()) as { report?: SiteReport; code?: string };
      if (body.report) setReport(body.report);
      else if (body.code && inputErrors[body.code]) showFieldError(inputErrors[body.code] ?? "");
      else setFailure(failureMessages[body.code ?? ""] ?? genericFailure);
    } catch {
      setFailure(genericFailure);
    } finally {
      turnstile.reset();
      setLoading(false);
    }
  }

  return (
    <div>
      <form
        method="post"
        action="/api/verificare-site"
        noValidate
        onSubmit={handleSubmit}
        onFocus={() => void turnstile.start()}
        className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-start"
      >
        <Input
          id="adresa-site"
          name="url"
          type="text"
          inputMode="url"
          autoComplete="url"
          autoCapitalize="none"
          spellCheck={false}
          label="Adresa site-ului"
          hint="De exemplu: firma-ta.ro"
          error={fieldError}
          maxLength={2048}
        />
        <Button type="submit" loading={loading} className="sm:mt-[2.1rem]">
          {loading ? "Verificăm…" : "Verifică site-ul"}
        </Button>
        <div ref={challengeRef} className="empty:hidden sm:col-span-2" />
      </form>
      <div role="alert" className="empty:hidden">
        {failure ? (
          <p className="mt-5 rounded-md border border-error bg-error-soft p-4 font-bold text-error">
            {failure}
          </p>
        ) : null}
      </div>
      {report ? <Report report={report} headingRef={reportRef} auditHref={auditHref} /> : null}
    </div>
  );
}

function Report({
  report,
  headingRef,
  auditHref,
}: {
  report: SiteReport;
  headingRef: React.RefObject<HTMLHeadingElement | null>;
  auditHref: string;
}) {
  const passed = report.checks.filter((check) => check.status === "pass").length;
  const statusOf = new Map(report.checks.map((check) => [check.id, check.status]));
  return (
    <section aria-labelledby="raport-titlu" className="mt-12 border-t border-grey-400 pt-8">
      <h2
        id="raport-titlu"
        ref={headingRef}
        tabIndex={-1}
        className="display-2 break-words outline-none"
      >
        Raport pentru {report.host}
      </h2>
      <p className="mt-3 text-lg">
        {passed} din {report.checks.length} verificări sunt în regulă.
      </p>
      {report.priorities.length > 0 ? (
        <div className="mt-8 rounded-lg bg-accent p-6 sm:p-8">
          <h3 className="display-3">Începe cu acestea</h3>
          <ol className="mt-4 list-decimal space-y-4 pl-6 marker:font-bold">
            {report.priorities.map((id) => (
              <li key={id} className="pl-2">
                <strong className="block">{checkTexts[id].label}</strong>
                {checkTexts[id][statusOf.get(id) ?? "warn"]}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      <h3 className="mt-10 display-3">Toate verificările</h3>
      <ul className="mt-4 border-b border-grey-400">
        {report.checks.map((check) => (
          <li
            key={check.id}
            className="grid gap-x-6 gap-y-2 border-t border-grey-400 py-4 sm:grid-cols-[9.5rem_1fr]"
          >
            <span
              className={`self-start justify-self-start rounded-sm px-2.5 py-1 text-sm font-bold ${statusClasses[check.status]}`}
            >
              {statusLabels[check.status]}
            </span>
            <div>
              <p className="font-bold">
                {checkTexts[check.id].label}
                {describeValue(check) ? (
                  <span className="font-normal text-grey-700"> · {describeValue(check)}</span>
                ) : null}
              </p>
              <p>{checkTexts[check.id][check.status]}</p>
            </div>
          </li>
        ))}
      </ul>
      <div className="on-ink mt-10 rounded-lg bg-brand p-6 text-paper sm:p-8">
        <h3 className="display-3">Vrei să știi și restul?</h3>
        <p className="mt-2 max-w-[56ch]">
          Verificarea automată vede o singură pagină. Auditul complet arată ce caută clienții tăi,
          ce pagini lipsesc și în ce ordine să repari.
        </p>
        <ButtonLink href={auditHref} tone="accent" className="mt-5">
          Cere auditul complet
        </ButtonLink>
      </div>
    </section>
  );
}
