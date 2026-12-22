import { readFile } from "node:fs/promises";
import path from "node:path";

const directory = path.join(process.cwd(), "node_modules/@fontsource/archivo/files");

export async function ogFonts() {
  const [latin, extended] = await Promise.all([
    readFile(path.join(directory, "archivo-latin-900-normal.woff")),
    readFile(path.join(directory, "archivo-latin-ext-900-normal.woff")),
  ]);
  return [
    { name: "Archivo", data: latin, weight: 900 as const, style: "normal" as const },
    { name: "ArchivoExt", data: extended, weight: 900 as const, style: "normal" as const },
  ];
}
