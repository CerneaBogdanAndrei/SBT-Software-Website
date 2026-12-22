import { createServer } from "node:http";
import { SMTPServer } from "smtp-server";

const messages: string[] = [];

const smtp = new SMTPServer({
  authOptional: true,
  disabledCommands: ["STARTTLS", "AUTH"],
  onData(stream, _session, callback) {
    const chunks: Buffer[] = [];
    stream.on("data", (chunk: Buffer) => chunks.push(chunk));
    stream.on("end", () => {
      const message = Buffer.concat(chunks).toString("utf8");
      if (message.includes("SMTPFAIL")) {
        callback(Object.assign(new Error("Rejected by test server"), { responseCode: 451 }));
        return;
      }
      messages.push(message);
      callback();
    });
  },
});

smtp.listen(Number(process.env.SMTP_PORT ?? 2525), "127.0.0.1");

createServer((_request, response) => {
  response.setHeader("Content-Type", "application/json");
  response.end(JSON.stringify(messages));
}).listen(Number(process.env.SMTP_HTTP_PORT ?? 2526), "127.0.0.1");
