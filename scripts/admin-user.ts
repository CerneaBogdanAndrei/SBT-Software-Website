import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { z } from "zod";
import { saveAdmin } from "../src/lib/admin/accounts";
import { maximumPasswordLength, minimumPasswordLength } from "../src/lib/admin/password";
import { runScript, withDatabase } from "./shared";

function readPassword(): Promise<string> {
  const interactive = Boolean(process.stdin.isTTY);
  if (interactive) process.stdout.write("Parola: ");
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const reader = createInterface({ input: process.stdin, output: silent, terminal: interactive });
  return new Promise((resolve) => {
    reader.once("line", (line) => {
      resolve(line);
      reader.close();
      if (interactive) process.stdout.write("\n");
    });
    reader.once("close", () => resolve(""));
  });
}

runScript(async () => {
  const email = z.email().max(200).safeParse(process.argv[2]);
  if (!email.success) throw new Error("Folosire: pnpm admin:user adresa@exemplu.ro");
  const password = await readPassword();
  if (password.length < minimumPasswordLength || password.length > maximumPasswordLength) {
    throw new Error(`Parola trebuie să aibă cel puțin ${minimumPasswordLength} caractere`);
  }
  await withDatabase((db) => saveAdmin(db, email.data, password));
  console.log("Contul de administrare a fost salvat. Sesiunile lui vechi au fost închise.");
});
