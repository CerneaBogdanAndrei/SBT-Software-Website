"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import type { AuditEntry } from "@/lib/admin/audit";
import type { SessionSummary } from "@/lib/admin/accounts";
import { AdminError, adminErrorMessage, adminFetch } from "./api";

type Dated<Row, Key extends keyof Row> = Omit<Row, Key> & Record<Key, string>;
type SecurityAnswer = {
  twoFactor: boolean;
  codesLeft: number;
  sessions: Dated<SessionSummary, "createdAt" | "lastSeenAt">[];
  audit: Dated<AuditEntry, "createdAt">[];
};

const dateFormat = new Intl.DateTimeFormat("ro-RO", {
  timeZone: "Europe/Bucharest",
  dateStyle: "medium",
  timeStyle: "short",
});

const actionLabels: Record<string, string> = {
  login: "Autentificare reușită",
  login_failed: "Autentificare respinsă",
  logout: "Ieșire din cont",
  recovery_code_used: "Cod de rezervă folosit",
  password_changed: "Parolă schimbată",
  two_factor_enabled: "Verificare în doi pași pornită",
  two_factor_disabled: "Verificare în doi pași oprită",
  other_sessions_closed: "Celelalte sesiuni închise",
  leads_viewed: "Cereri vizualizate",
  lead_status_changed: "Starea unei cereri schimbată",
};

const actionLabel = (action: string) =>
  actionLabels[action] ?? (action.startsWith("site_theme") ? "Tema site-ului schimbată" : action);

const valueOf = (form: HTMLFormElement, name: string) => String(new FormData(form).get(name) ?? "");

export function SecurityAdmin({
  required,
  onChanged,
  onSignedOut,
}: {
  required: boolean;
  onChanged: () => Promise<void>;
  onSignedOut: () => void;
}) {
  const [data, setData] = useState<SecurityAnswer | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = useCallback(
    async (task: () => Promise<void>) => {
      setBusy(true);
      setNotice(null);
      setFailure(null);
      try {
        await task();
      } catch (error) {
        if (error instanceof AdminError && error.code === "signed-out") onSignedOut();
        setFailure(adminErrorMessage(error));
      } finally {
        setBusy(false);
      }
    },
    [onSignedOut],
  );

  const load = useCallback(async () => {
    setData(await adminFetch<SecurityAnswer>("security"));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void run(load), 0);
    return () => clearTimeout(timer);
  }, [load, run]);

  function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    void run(async () => {
      const next = valueOf(form, "next");
      if (next !== valueOf(form, "repeat")) {
        setFailure("Cele două parole noi nu sunt la fel.");
        return;
      }
      const code = valueOf(form, "code").trim();
      await adminFetch("password", "PUT", {
        password: valueOf(form, "password"),
        next,
        ...(code ? { code } : {}),
      });
      form.reset();
      setNotice("Parola a fost schimbată. Celelalte sesiuni au fost închise.");
      await load();
    });
  }

  const closeOthers = () =>
    run(async () => {
      await adminFetch("security", "DELETE");
      setNotice("Celelalte sesiuni au fost închise.");
      await load();
    });

  return (
    <section aria-labelledby="securitate-titlu" className="grid gap-10">
      <div>
        <h2 id="securitate-titlu" className="display-3">
          Securitatea contului
        </h2>
        {required ? (
          <p className="mt-3 max-w-[65ch] rounded-lg border border-grey-400 bg-accent p-4 font-bold">
            Pornește verificarea în doi pași ca să vezi cererile și temele.
          </p>
        ) : null}
        <div
          role="status"
          className="mt-4 rounded-md bg-success-soft p-4 font-bold text-success empty:hidden"
        >
          {notice}
        </div>
        <div
          role="alert"
          className="mt-4 rounded-md bg-error-soft p-4 font-bold text-error empty:hidden"
        >
          {failure}
        </div>
      </div>
      {data ? (
        <>
          <TwoFactor
            enabled={data.twoFactor}
            codesLeft={data.codesLeft}
            busy={busy}
            run={run}
            onDone={async (message) => {
              setNotice(message);
              await load();
              await onChanged();
            }}
          />
          <form method="post" onSubmit={changePassword} className="grid max-w-md gap-5">
            <h3 className="display-3">Schimbă parola</h3>
            <Input
              id="parola-actuala"
              name="password"
              type="password"
              label="Parola actuală"
              autoComplete="current-password"
              required
            />
            <Input
              id="parola-noua"
              name="next"
              type="password"
              label="Parola nouă"
              hint="Minimum 12 caractere. Cel mai simplu e s-o generezi cu un manager de parole."
              autoComplete="new-password"
              minLength={12}
              required
            />
            <Input
              id="parola-repetata"
              name="repeat"
              type="password"
              label="Repetă parola nouă"
              autoComplete="new-password"
              required
            />
            {data.twoFactor ? <CodeInput id="parola-cod" /> : null}
            <Button type="submit" disabled={busy}>
              Schimbă parola
            </Button>
          </form>
          <div>
            <h3 className="display-3">Sesiuni deschise</h3>
            <ul className="mt-4 border-t border-grey-400">
              {data.sessions.map((session) => (
                <li
                  key={`${session.createdAt}-${session.device}`}
                  className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-b border-grey-200 py-3"
                >
                  <span className="font-bold">
                    {session.device || "Dispozitiv necunoscut"}
                    {session.current ? " (aceasta)" : ""}
                  </span>
                  <span>Activă: {dateFormat.format(new Date(session.lastSeenAt))}</span>
                </li>
              ))}
            </ul>
            {data.sessions.length > 1 ? (
              <Button tone="outline" className="mt-4" disabled={busy} onClick={closeOthers}>
                Închide celelalte sesiuni
              </Button>
            ) : null}
          </div>
          {data.audit.length > 0 ? (
            <div>
              <h3 className="display-3">Jurnal de activitate</h3>
              <ul className="mt-4 border-t border-grey-400">
                {data.audit.map((entry) => (
                  <li
                    key={entry.id}
                    className="grid gap-x-6 gap-y-1 border-b border-grey-200 py-3 sm:grid-cols-[12rem_1fr_auto]"
                  >
                    <span className="text-grey-700">
                      {dateFormat.format(new Date(entry.createdAt))}
                    </span>
                    <span className="font-bold">{actionLabel(entry.action)}</span>
                    <span className="break-all">{entry.email ?? "Cont șters"}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </>
      ) : failure ? null : (
        <p role="status">Se încarcă…</p>
      )}
    </section>
  );
}

export function CodeInput({ id }: { id: string }) {
  return (
    <Input
      id={id}
      name="code"
      label="Codul din aplicație"
      hint="6 cifre sau un cod de rezervă."
      autoComplete="one-time-code"
      autoCapitalize="characters"
      spellCheck={false}
      maxLength={40}
      required
    />
  );
}

function TwoFactor({
  enabled,
  codesLeft,
  busy,
  run,
  onDone,
}: {
  enabled: boolean;
  codesLeft: number;
  busy: boolean;
  run: (task: () => Promise<void>) => Promise<void>;
  onDone: (message: string) => Promise<void>;
}) {
  const [setup, setSetup] = useState<{ secret: string; qr: string } | null>(null);
  const [recoveryCodes, setRecoveryCodes] = useState<string[] | null>(null);

  function start(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = valueOf(event.currentTarget, "password");
    void run(async () => setSetup(await adminFetch("two-factor", "POST", { password })));
  }

  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const code = valueOf(event.currentTarget, "code").replace(/\s/g, "");
    void run(async () => {
      const answer = await adminFetch<{ recoveryCodes: string[] }>("two-factor", "PUT", { code });
      setSetup(null);
      setRecoveryCodes(answer.recoveryCodes);
    });
  }

  function disable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const body = { password: valueOf(form, "password"), code: valueOf(form, "code").trim() };
    void run(async () => {
      await adminFetch("two-factor", "DELETE", body);
      await onDone("Verificarea în doi pași a fost oprită.");
    });
  }

  if (recoveryCodes) {
    return (
      <div className="max-w-xl rounded-lg border border-grey-400 p-5">
        <h3 className="display-3">Păstrează codurile de rezervă</h3>
        <p className="mt-3">
          Fiecare cod merge o singură dată, dacă pierzi telefonul. Nu le mai afișăm după ce închizi
          această listă.
        </p>
        <ul className="mt-4 grid gap-2 font-mono text-lg sm:grid-cols-2">
          {recoveryCodes.map((code) => (
            <li key={code}>{code}</li>
          ))}
        </ul>
        <Button
          className="mt-5"
          disabled={busy}
          onClick={() =>
            run(async () => {
              await onDone("Verificarea în doi pași este pornită.");
              setRecoveryCodes(null);
            })
          }
        >
          Le-am salvat
        </Button>
      </div>
    );
  }

  if (setup) {
    return (
      <form method="post" onSubmit={confirm} className="grid max-w-md gap-5">
        <h3 className="display-3">Leagă aplicația de autentificare</h3>
        <p>Scanează codul cu aplicația, apoi scrie cele 6 cifre afișate.</p>
        <img
          src={setup.qr}
          width={220}
          height={220}
          alt="Cod QR pentru aplicația de autentificare"
          className="rounded-lg border border-grey-400"
        />
        <p>
          Nu poți scana? Scrie cheia manual:{" "}
          <span className="font-mono font-bold break-all">
            {setup.secret.match(/.{1,4}/g)?.join(" ")}
          </span>
        </p>
        <Input
          id="doi-pasi-cod"
          name="code"
          label="Codul din aplicație"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          required
        />
        <Button type="submit" disabled={busy}>
          Pornește verificarea
        </Button>
      </form>
    );
  }

  return (
    <form method="post" onSubmit={enabled ? disable : start} className="grid max-w-md gap-5">
      <h3 className="display-3">Verificare în doi pași</h3>
      <p>
        {enabled
          ? `Este pornită. Mai ai ${codesLeft} ${codesLeft === 1 ? "cod" : "coduri"} de rezervă. Ca să primești altele, oprește verificarea și pornește-o din nou.`
          : "Pe lângă parolă, îți cerem un cod din telefon. Merge cu orice aplicație de autentificare."}
      </p>
      <Input
        id="doi-pasi-parola"
        name="password"
        type="password"
        label="Parola contului"
        autoComplete="current-password"
        required
      />
      {enabled ? <CodeInput id="doi-pasi-oprire" /> : null}
      <Button type="submit" tone={enabled ? "outline" : "ink"} disabled={busy}>
        {enabled ? "Oprește verificarea" : "Pornește verificarea în doi pași"}
      </Button>
    </form>
  );
}
