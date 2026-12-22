import { brand } from "@/config/brand";
import { services } from "@/config/services";
import type { Lead } from "@/db/schema";
import { formatPhone } from "@/lib/contact-links";
import type { MailMessage } from "./mailer";

const entities: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => entities[character] ?? character);
}

function layout(heading: string, body: string): string {
  const { ink, brand: green, mark, paper } = brand.colors;
  return `<!doctype html><html lang="ro"><body style="margin:0;background:${paper};color:${ink};font-family:Onest,'Segoe UI',Verdana,sans-serif;font-size:16px;line-height:1.5"><div style="max-width:560px;margin:0 auto;padding:24px"><p style="background:${green};color:${paper};border-radius:10px;padding:14px 18px;font-size:18px;font-weight:bold;margin:0 0 24px">${escapeHtml(brand.name)}<span style="display:inline-block;width:4px;height:18px;margin-left:5px;background:${mark};vertical-align:-3px"></span></p><h1 style="font-size:22px">${escapeHtml(heading)}</h1>${body}</div></body></html>`;
}

const securityEvents = {
  password: "Parola contului tău de administrare a fost schimbată.",
  "two-factor-on": "Verificarea în doi pași a fost pornită pentru contul tău de administrare.",
  "two-factor-off": "Verificarea în doi pași a fost oprită pentru contul tău de administrare.",
  recovery: "Un cod de rezervă a fost folosit pentru contul tău de administrare.",
} as const;

export type SecurityEvent = keyof typeof securityEvents;

export function securityAlert(to: string, event: SecurityEvent): MailMessage {
  const heading = "Schimbare de securitate";
  const paragraphs = [
    securityEvents[event],
    "Dacă nu ai fost tu, schimbă parola imediat și închide celelalte sesiuni din Administrare, secțiunea Securitate.",
  ];
  return {
    to,
    subject: `${heading} | ${brand.name}`,
    text: `${paragraphs.join("\n\n")}\n`,
    html: layout(
      heading,
      paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join(""),
    ),
  };
}

export function leadNotification(lead: Lead, to: string): MailMessage {
  const rows: [string, string | null][] = [
    ["Serviciu", services[lead.service].label],
    ["Nume", lead.name],
    ["Telefon", formatPhone(lead.phone)],
    ["Email", lead.email],
    ["Firmă", lead.company],
    ["Pagina", lead.sourcePath],
    ["Campanie", [lead.utmSource, lead.utmMedium, lead.utmCampaign].filter(Boolean).join(" / ")],
  ];
  const visible = rows.filter((row): row is [string, string] => Boolean(row[1]));
  const heading = `Cerere nouă: ${services[lead.service].label}`;
  return {
    to,
    replyTo: lead.email ?? undefined,
    subject: `${heading} (${lead.name})`,
    text: `${visible.map(([label, value]) => `${label}: ${value}`).join("\n")}\n\n${lead.message}\n`,
    html: layout(
      heading,
      `<table cellpadding="6" style="border-collapse:collapse">${visible
        .map(
          ([label, value]) =>
            `<tr><th align="left" valign="top">${label}</th><td>${escapeHtml(value)}</td></tr>`,
        )
        .join("")}</table><p style="white-space:pre-wrap">${escapeHtml(lead.message)}</p>`,
    ),
  };
}

export function leadConfirmation(lead: Lead & { email: string }): MailMessage {
  const service = services[lead.service].label;
  const contact = brand.phone ? ` Dacă e urgent, ne suni la ${formatPhone(brand.phone)}.` : "";
  const paragraphs = [
    `Am primit cererea ta pentru: ${service}.`,
    `O citim și te contactăm la telefonul pe care ni l-ai lăsat.${contact}`,
    "Dacă nu ai trimis tu această cerere, ignoră mesajul.",
  ];
  return {
    to: lead.email,
    subject: `Am primit cererea ta | ${brand.name}`,
    text: `Bună,\n\n${paragraphs.join("\n\n")}\n\n${brand.name}\n`,
    html: layout(
      "Am primit cererea ta",
      paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join(""),
    ),
  };
}
