"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { siteThemes, type SiteTheme } from "@/config/themes";
import { AdminError, adminErrorMessage, adminFetch } from "./api";

type ThemeAnswer = {
  active: string;
  options: Record<string, Record<string, boolean>>;
  updatedAt: string | null;
};

const dateFormat = new Intl.DateTimeFormat("ro-RO", {
  timeZone: "Europe/Bucharest",
  dateStyle: "long",
  timeStyle: "short",
});

export function ThemesAdmin({ onSignedOut }: { onSignedOut: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<ThemeAnswer | null>(null);
  const [pending, setPending] = useState(false);
  const [candidate, setCandidate] = useState<SiteTheme | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const request = useCallback(
    async (method: "GET" | "PUT", body?: unknown) => {
      try {
        setState(await adminFetch<ThemeAnswer>("theme", method, body));
        setFailure(null);
        return true;
      } catch (error) {
        if (error instanceof AdminError && error.code === "signed-out") onSignedOut();
        setFailure(adminErrorMessage(error));
        return false;
      }
    },
    [onSignedOut],
  );

  useEffect(() => {
    const timer = setTimeout(() => void request("GET"), 0);
    return () => clearTimeout(timer);
  }, [request]);

  async function save(body: unknown) {
    setPending(true);
    setNotice(null);
    if (await request("PUT", body)) setNotice("Tema a fost actualizată.");
    setPending(false);
  }

  function ask(theme: SiteTheme) {
    setCandidate(theme);
    dialogRef.current?.showModal();
  }

  async function confirm() {
    dialogRef.current?.close();
    if (candidate) await save({ active: candidate.key });
  }

  return (
    <section aria-labelledby="teme-titlu">
      <h2 id="teme-titlu" className="display-3">
        Tema site-ului
      </h2>
      <p className="mt-2 max-w-[65ch]">
        Tema activă se vede pe paginile publice, pentru toți vizitatorii. Administrarea rămâne mereu
        în tema implicită.{" "}
        <a
          href="/"
          target="_blank"
          rel="noopener"
          className="font-bold underline underline-offset-4"
        >
          Deschide site-ul
          <span className="sr-only"> (filă nouă)</span>
        </a>
      </p>
      <div
        role="status"
        className="mt-4 rounded-md bg-success-soft p-4 font-bold text-success empty:hidden"
      >
        {notice}
      </div>
      <div role="alert" className="mt-4 empty:hidden">
        {failure ? (
          <div className="flex flex-wrap items-center gap-4 rounded-md bg-error-soft p-4">
            <p className="font-bold text-error">{failure}</p>
            {state ? null : <Button onClick={() => request("GET")}>Reîncearcă</Button>}
          </div>
        ) : null}
      </div>
      {!state && !failure ? (
        <p role="status" className="mt-6">
          Se încarcă temele…
        </p>
      ) : null}
      {state ? (
        <>
          <ul className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {siteThemes.map((theme) => (
              <ThemeCard
                key={theme.key}
                theme={theme}
                active={state.active === theme.key}
                options={state.options[theme.key] ?? {}}
                pending={pending}
                onActivate={() => ask(theme)}
                onOption={(key, value) => save({ options: { [theme.key]: { [key]: value } } })}
              />
            ))}
          </ul>
          {state.updatedAt ? (
            <p className="mt-5 text-sm text-grey-700">
              Ultima modificare: {dateFormat.format(new Date(state.updatedAt))}
            </p>
          ) : null}
        </>
      ) : null}
      <dialog
        ref={dialogRef}
        aria-labelledby="teme-confirmare"
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg border border-grey-400 bg-paper p-6 text-ink backdrop:bg-ink/60"
      >
        <h3 id="teme-confirmare" className="display-3">
          Activezi „{candidate?.name}”?
        </h3>
        <p className="mt-3">
          Tema se aplică imediat pe paginile publice, pentru toți vizitatorii. Poți reveni oricând
          la tema anterioară.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button onClick={confirm}>Da, activează</Button>
          <Button tone="outline" onClick={() => dialogRef.current?.close()}>
            Renunță
          </Button>
        </div>
      </dialog>
    </section>
  );
}

function ThemeCard({
  theme,
  active,
  options,
  pending,
  onActivate,
  onOption,
}: {
  theme: SiteTheme;
  active: boolean;
  options: Record<string, boolean>;
  pending: boolean;
  onActivate: () => void;
  onOption: (key: string, value: boolean) => void;
}) {
  return (
    <li
      aria-current={active ? "true" : undefined}
      className={`flex flex-col overflow-hidden rounded-lg border border-grey-400 ${active ? "outline-4 outline-brand" : ""}`}
    >
      <svg
        viewBox={`0 0 ${theme.previewColors.length} 1`}
        preserveAspectRatio="none"
        aria-hidden="true"
        className="h-14 w-full border-b border-grey-400"
      >
        {theme.previewColors.map((color, index) => (
          <rect key={color} x={index} width="1" height="1" fill={color} />
        ))}
      </svg>
      <div className="flex flex-1 flex-col gap-4 p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="display-3">{theme.name}</h3>
          <span
            className={`px-2 py-0.5 text-sm font-bold ${active ? "bg-success-soft text-success" : "bg-grey-100 text-grey-700"}`}
          >
            {active ? "Activă" : "Inactivă"}
          </span>
        </div>
        <p>{theme.description}</p>
        {theme.options.map((option) => (
          <label
            key={option.key}
            className="flex cursor-pointer items-start gap-3 rounded-md border border-grey-200 p-3"
          >
            <input
              type="checkbox"
              checked={options[option.key] ?? option.default}
              disabled={pending}
              onChange={(event) => onOption(option.key, event.target.checked)}
              className="mt-0.5 size-6 shrink-0 accent-ink"
            />
            <span>
              <span className="font-bold">{option.label}</span>
              <span className="mt-1 block text-sm text-grey-700">{option.hint}</span>
            </span>
          </label>
        ))}
        <Button className="mt-auto" disabled={active || pending} onClick={onActivate}>
          {active ? "Tema este activă" : "Activează"}
        </Button>
      </div>
    </li>
  );
}
