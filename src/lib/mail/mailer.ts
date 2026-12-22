import nodemailer from "nodemailer";

export type MailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

export interface Mailer {
  send(message: MailMessage): Promise<void>;
}

export function headerSafe(value: string, maxLength = 150): string {
  return value
    .replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, " ")
    .trim()
    .slice(0, maxLength);
}

const localHosts = new Set(["127.0.0.1", "localhost", "[::1]"]);

const needsTls = (smtpUrl: string) =>
  !URL.canParse(smtpUrl) || !localHosts.has(new URL(smtpUrl).hostname);

export function createSmtpMailer(smtpUrl: string, from: string): Mailer {
  const transport = nodemailer.createTransport({
    url: smtpUrl,
    requireTLS: needsTls(smtpUrl),
    tls: { minVersion: "TLSv1.2" },
    connectionTimeout: 10_000,
    socketTimeout: 15_000,
    disableFileAccess: true,
    disableUrlAccess: true,
  });
  return {
    async send(message) {
      await transport.sendMail({
        from,
        to: message.to,
        replyTo: message.replyTo ? headerSafe(message.replyTo) : undefined,
        subject: headerSafe(message.subject),
        text: message.text,
        html: message.html,
      });
    },
  };
}
