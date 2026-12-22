import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { z } from "zod";
import { removeAdmin, resetTwoFactor, saveAdmin } from "../src/lib/admin/accounts";
import { passwordProblem } from "../src/lib/admin/password";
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

const usage = "Folosire: pnpm admin:user adresa@exemplu.ro [--reset-2fa | --remove]";

runScript(async () => {
  const [address, option] = process.argv.slice(2);
  const email = z.email().max(200).safeParse(address);
  if (!email.success) throw new Error(usage);
  if (option === "--remove" || option === "--reset-2fa") {
    const change = option === "--remove" ? removeAdmin : resetTwoFactor;
    if (!(await withDatabase((db) => change(db, email.data)))) throw new Error("Contul nu există");
    console.log(
      option === "--remove"
        ? "Contul de administrare a fost șters."
        : "Verificarea în doi pași a fost ștearsă. Contul o poate porni din nou.",
    );
    return;
  }
  if (option) throw new Error(usage);
  const password = await readPassword();
  const problem = passwordProblem(password, email.data);
  if (problem) throw new Error(problem);
  await withDatabase((db) => saveAdmin(db, email.data, password));
  console.log("Contul de administrare a fost salvat. Sesiunile lui vechi au fost închise.");
});
