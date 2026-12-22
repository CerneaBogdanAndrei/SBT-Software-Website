"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/fields";
import { adminErrorMessage, adminFetch } from "./api";
import { LeadsAdmin } from "./leads-admin";
import { ThemesAdmin } from "./themes-admin";

const tabs = [
  { id: "cereri", label: "Cereri de ofertă" },
  { id: "teme", label: "Gestiune teme" },
] as const;

type TabId = (typeof tabs)[number]["id"];
type Session =
  | { state: "loading" }
  | { state: "signed-out" }
  | { state: "failed" }
  | { state: "ready"; email: string };

function tabFromAddress(): TabId {
  const requested = new URLSearchParams(window.location.search).get("tab");
  return tabs.find((tab) => tab.id === requested)?.id ?? "cereri";
}

export function AdminApp() {
  const [session, setSession] = useState<Session>({ state: "loading" });
  const [tab, setTab] = useState<TabId>("cereri");

  const load = useCallback(async () => {
    try {
      const { email } = await adminFetch<{ email: string | null }>("session");
      if (!email) {
        setSession({ state: "signed-out" });
        return;
      }
      setTab(tabFromAddress());
      setSession({ state: "ready", email });
    } catch {
      setSession({ state: "failed" });
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  const onSignedOut = useCallback(() => setSession({ state: "signed-out" }), []);

  if (session.state === "loading") return <p role="status">Se încarcă…</p>;
  if (session.state === "failed") {
    return (
      <div role="alert" className="grid justify-items-start gap-4">
        <p>{adminErrorMessage(null)}</p>
        <Button onClick={load}>Reîncearcă</Button>
      </div>
    );
  }
  if (session.state === "signed-out") return <SignIn onDone={load} />;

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
      <nav aria-label="Secțiuni" className="mt-8 flex flex-wrap border-b-2 border-ink">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-current={tab === item.id ? "page" : undefined}
            onClick={() => openTab(item.id)}
            className="min-h-12 px-4 font-bold hover:bg-accent aria-[current=page]:bg-ink aria-[current=page]:text-paper"
          >
            {item.label}
          </button>
        ))}
      </nav>
      <div className="mt-8">
        {tab === "teme" ? (
          <ThemesAdmin onSignedOut={onSignedOut} />
        ) : (
          <LeadsAdmin onSignedOut={onSignedOut} />
        )}
      </div>
    </>
  );
}

function SignIn({ onDone }: { onDone: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setBusy(true);
    setFailure(null);
    try {
      await adminFetch("session", "POST", {
        email: String(data.get("email") ?? "").trim(),
        password: String(data.get("password") ?? ""),
      });
      await onDone();
    } catch (error) {
      setFailure(adminErrorMessage(error));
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
