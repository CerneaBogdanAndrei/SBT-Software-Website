"use client";

import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/fields";
import { leadStatuses, leadStatusLabels, type LeadStatus } from "@/config/lead-status";
import { services } from "@/config/services";
import { formatPhone, telHref } from "@/lib/contact-links";
import type { LeadSummary } from "@/lib/leads/repository";
import { AdminError, adminErrorMessage, adminFetch } from "./api";

type LeadRow = Omit<LeadSummary, "createdAt"> & { createdAt: string };

const dateFormat = new Intl.DateTimeFormat("ro-RO", {
  timeZone: "Europe/Bucharest",
  dateStyle: "medium",
  timeStyle: "short",
});

export function LeadsAdmin({ onSignedOut }: { onSignedOut: () => void }) {
  const [status, setStatus] = useState<LeadStatus | "">("");
  const [rows, setRows] = useState<LeadRow[] | null>(null);
  const [failure, setFailure] = useState<string | null>(null);

  const fail = useCallback(
    (error: unknown) => {
      if (error instanceof AdminError && error.code === "signed-out") onSignedOut();
      setFailure(adminErrorMessage(error));
    },
    [onSignedOut],
  );

  const load = useCallback(async () => {
    try {
      const query = status ? `?status=${status}` : "";
      setRows((await adminFetch<{ leads: LeadRow[] }>(`leads${query}`)).leads);
      setFailure(null);
    } catch (error) {
      fail(error);
    }
  }, [status, fail]);

  useEffect(() => {
    const timer = setTimeout(load, 0);
    return () => clearTimeout(timer);
  }, [load]);

  async function change(id: string, next: LeadStatus) {
    try {
      await adminFetch(`leads/${id}`, "PATCH", { status: next });
      await load();
    } catch (error) {
      fail(error);
    }
  }

  return (
    <section aria-labelledby="cereri-titlu">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="cereri-titlu" className="display-3">
          Cereri primite
        </h2>
        <div className="flex flex-wrap items-end gap-3">
          <Select
            id="filtru-stare"
            label="Arată"
            value={status}
            onChange={(event) => setStatus(event.target.value as LeadStatus | "")}
          >
            <option value="">Toate cererile</option>
            {leadStatuses.map((item) => (
              <option key={item} value={item}>
                {leadStatusLabels[item]}
              </option>
            ))}
          </Select>
          <Button tone="outline" onClick={load}>
            Reîncarcă
          </Button>
        </div>
      </div>
      <div role="alert" className="mt-4 font-bold text-error empty:hidden">
        {failure}
      </div>
      {rows === null && !failure ? <p className="mt-6">Se încarcă cererile…</p> : null}
      {rows?.length === 0 ? <p className="mt-6">Nu există cereri pentru acest filtru.</p> : null}
      <ul className="mt-6 grid gap-4">
        {rows?.map((lead) => (
          <LeadCard key={lead.id} lead={lead} onStatus={(next) => change(lead.id, next)} />
        ))}
      </ul>
    </section>
  );
}

function LeadCard({ lead, onStatus }: { lead: LeadRow; onStatus: (next: LeadStatus) => void }) {
  return (
    <li className="grid gap-5 rounded-lg border border-grey-400 p-5 lg:grid-cols-[1fr_15rem]">
      <div className="min-w-0">
        <p className="text-sm text-grey-700">
          {dateFormat.format(new Date(lead.createdAt))} · {lead.sourcePath}
        </p>
        <h3 className="mt-1 display-3">{lead.name}</h3>
        <p className="font-bold">
          {services[lead.service].label}
          {lead.company ? ` · ${lead.company}` : ""}
        </p>
        <p className="mt-3 break-words whitespace-pre-wrap">{lead.message}</p>
      </div>
      <div className="grid content-start gap-2">
        <a
          href={telHref(lead.phone)}
          className="inline-flex min-h-11 items-center font-bold underline underline-offset-4"
        >
          {formatPhone(lead.phone)}
        </a>
        {lead.email ? (
          <a
            href={`mailto:${lead.email}`}
            className="inline-flex min-h-11 items-center break-all underline underline-offset-4"
          >
            {lead.email}
          </a>
        ) : null}
        <Select
          id={`stare-${lead.id}`}
          label="Stare"
          value={lead.status}
          onChange={(event) => onStatus(event.target.value as LeadStatus)}
        >
          {leadStatuses.map((item) => (
            <option key={item} value={item}>
              {leadStatusLabels[item]}
            </option>
          ))}
        </Select>
        {lead.notificationStatus === "failed" ? (
          <p className="text-sm font-bold text-error">Emailul de notificare nu a plecat.</p>
        ) : null}
      </div>
    </li>
  );
}
