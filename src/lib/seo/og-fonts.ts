import { readFile } from "node:fs/promises";
import path from "node:path";

const directory = path.join(process.cwd(), "node_modules/@fontsource/gabarito/files");

export async function ogFonts() {
  const [latin, extended] = await Promise.all([
    readFile(path.join(directory, "gabarito-latin-700-normal.woff")),
    readFile(path.join(directory, "gabarito-latin-ext-700-normal.woff")),
  ]);
  return [
    { name: "Gabarito", data: latin, weight: 700 as const, style: "normal" as const },
    { name: "GabaritoExt", data: extended, weight: 700 as const, style: "normal" as const },
  ];
}
