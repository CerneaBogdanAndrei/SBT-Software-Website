import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { brand } from "@/config/brand";
import { createLimiter } from "@/lib/site-check/limiter";

type Cost = { log2N: number; r: number; p: number };

const currentCost: Cost = { log2N: 15, r: 8, p: 3 };
const legacyCost: Cost = { log2N: 15, r: 8, p: 1 };
const keyLength = 32;
const derivations = createLimiter(4);

export const minimumPasswordLength = 12;
export const maximumPasswordLength = 200;

function derive(password: string, salt: Buffer, cost: Cost): Promise<Buffer> {
  const options = { N: 2 ** cost.log2N, r: cost.r, p: cost.p, maxmem: 64 * 1024 * 1024 };
  return derivations.run(
    () =>
      new Promise((resolve, reject) => {
        scrypt(password.normalize("NFKC"), salt, keyLength, options, (error, key) =>
          error ? reject(error) : resolve(key),
        );
      }),
  );
}

const encode = ({ log2N, r, p }: Cost, salt: Buffer, key: Buffer) =>
  ["scrypt", log2N, r, p, salt.toString("base64url"), key.toString("base64url")].join(".");

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  return encode(currentCost, salt, await derive(password, salt, currentCost));
}

const unknownAccountHash = encode(currentCost, Buffer.alloc(16), Buffer.alloc(keyLength));

function parse(stored: string): { cost: Cost; salt: Buffer; key: Buffer } {
  const parts = stored.split(".");
  const isCurrent = parts.length === 6;
  const [salt = "", key = ""] = isCurrent ? parts.slice(4) : parts;
  return {
    cost: isCurrent
      ? { log2N: Number(parts[1]), r: Number(parts[2]), p: Number(parts[3]) }
      : legacyCost,
    salt: Buffer.from(salt, "base64url"),
    key: Buffer.from(key, "base64url"),
  };
}

export async function verifyPassword(password: string, stored: string | null): Promise<boolean> {
  const expected = parse(stored ?? unknownAccountHash);
  const key = await derive(password, expected.salt, expected.cost);
  const matches = key.length === expected.key.length && timingSafeEqual(key, expected.key);
  return matches && stored !== null;
}

export function needsRehash(stored: string): boolean {
  const { cost } = parse(stored);
  return (Object.keys(currentCost) as (keyof Cost)[]).some((key) => cost[key] < currentCost[key]);
}

const commonParts = [
  "parola",
  "password",
  "qwerty",
  "asdfgh",
  "123456",
  "654321",
  "letmein",
  "welcome",
  "admin",
  "iloveyou",
  "teiubesc",
];

export function passwordProblem(password: string, email: string): string | null {
  if (password.length < minimumPasswordLength) {
    return `Parola trebuie să aibă cel puțin ${minimumPasswordLength} caractere.`;
  }
  if (password.length > maximumPasswordLength) {
    return `Parola poate avea cel mult ${maximumPasswordLength} de caractere.`;
  }
  const lower = password.toLowerCase();
  if (new Set(lower).size < 6) return "Parola repetă prea puține caractere.";
  const personal = [email.split("@")[0] ?? "", brand.shortName, brand.name.replaceAll(" ", "")]
    .map((part) => part.toLowerCase())
    .filter((part) => part.length >= 3);
  const rest = [...commonParts, ...personal].reduce(
    (text, part) => text.replaceAll(part, ""),
    lower,
  );
  return rest.length < 8
    ? "Parola e ușor de ghicit. Nu te baza pe cuvinte comune, pe email sau pe numele firmei."
    : null;
}
