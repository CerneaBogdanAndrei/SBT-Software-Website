"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { AdminError, adminErrorMessage, adminFetch } from "./api";
import { LeadsAdmin } from "./leads-admin";
import { CodeInput, SecurityAdmin } from "./security-admin";
import { ThemesAdmin } from "./themes-admin";

const tabs = [
  { id: "cereri", label: "Cereri de ofertă" },
  { id: "teme", label: "Gestiune teme" },
  { id: "securitate", label: "Securitate" },
] as const;

type TabId = (typeof tabs)[number]["id"];
type Session =
  | { state: "loading" }
  | { state: "signed-out" }
  | { state: "failed" }
  | { state: "ready"; email: string; mustEnableTwoFactor: boolean };

function tabFromAddress(): TabId {
  const requested = new URLSearchParams(window.location.search).get("tab");
  return tabs.find((tab) => tab.id === requested)?.id ?? "cereri";
}

export function AdminApp() {
  const [session, setSession] = useState<Session>({ state: "loading" });
  const [tab, setTab] = useState<TabId>("cereri");

  const load = useCallback(async () => {
    try {
      const { email, mustEnableTwoFactor } = await adminFetch<{
        email: string | null;
        mustEnableTwoFactor: boolean;
      }>("session");
      if (!email) {
        setSession({ state: "signed-out" });
        return;
      }
      setTab(mustEnableTwoFactor ? "securitate" : tabFromAddress());
      setSession({ state: "ready", email, mustEnableTwoFactor });
    } catch {
      setSession({ state: "failed" });
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const onSignedOut = useCallback(() => setSession({ state: "signed-out" }), []);

  if (session.state === "loading") {
    return (
      <>
        <h1 className="sr-only">Administrare</h1>
        <p role="status">Se încarcă…</p>
      </>
    );
  }
  if (session.state === "failed") {
    return (
      <div role="alert" className="grid justify-items-start gap-4">
        <h1 className="display-2">Administrare</h1>
        <p>{adminErrorMessage(null)}</p>
        <Button onClick={load}>Reîncearcă</Button>
      </div>
    );
  }
  if (session.state === "signed-out") return <SignIn onDone={load} />;

  const visibleTabs = session.mustEnableTwoFactor
    ? tabs.filter((item) => item.id === "securitate")
    : tabs;

  function openTab(next: TabId) {
    setTab(next);
    window.history.replaceState(null, "", `?tab=${next}`);
  }

  async function leave() {
    await adminFetch("session", "DELETE").catch(() => undefined);
    onSignedOut();
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="display-2">Administrare</h1>
        <div className="flex flex-wrap items-center gap-4">
          <p className="break-all">{session.email}</p>
          <Button tone="outline" onClick={leave}>
            Ieși din cont
          </Button>
        </div>
      </div>
      <nav aria-label="Secțiuni" className="mt-8 flex flex-wrap border-b border-grey-400">
        {visibleTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => openTab(item.id)}
            className="min-h-12 px-4 font-bold hover:bg-accent aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-brand)]"
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "securitate" ? (
          <SecurityAdmin
            required={session.mustEnableTwoFactor}
            onChanged={load}
            onSignedOut={onSignedOut}
          />
        ) : null}
        {tab === "teme" ? <ThemesAdmin onSignedOut={onSignedOut} /> : null}
        {tab === "cereri" ? <LeadsAdmin onSignedOut={onSignedOut} /> : null}
      </div>
    </>
  );
}

function SignIn({ onDone }: { onDone: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);
  const [askCode, setAskCode] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setFailure(null);
    try {
      await adminFetch("session", "POST", {
        email: String(data.get("email") ?? "").trim(),
        password: String(data.get("password") ?? ""),
        ...(askCode ? { code: String(data.get("code") ?? "").trim() } : {}),
      });
      await onDone();
    } catch (error) {
      const needsCode = error instanceof AdminError && error.code === "code-required";
      if (needsCode) setAskCode(true);
      setFailure(needsCode && !askCode ? null : adminErrorMessage(error));
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="display-2">Administrare</h1>
      <form method="post" onSubmit={submit} className="mt-8 grid gap-5">
        <Input
          id="admin-email"
          name="email"
          type="email"
          label="Email"
          autoComplete="username"
          required
        />
        <Input
          id="admin-parola"
          name="password"
          type="password"
          label="Parolă"
          autoComplete="current-password"
          required
        />
        {askCode ? <CodeInput id="admin-cod" /> : null}
        <div role="alert" className="font-bold text-error empty:hidden">
          {failure}
        </div>
        <Button type="submit" loading={busy} disabled={busy}>
          {busy ? "Se verifică…" : "Intră în cont"}
        </Button>
      </form>
    </div>
  );
}
