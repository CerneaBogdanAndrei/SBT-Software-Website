import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse } from "yaml";
import { z } from "zod";
import { fixturesEnabled } from "@/config/fixtures";
import { serviceIds } from "@/config/services";

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const guideSchema = z.strictObject({
  title: z.string().min(10).max(70),
  description: z.string().min(60).max(170),
  summary: z.string().min(40),
  publishedAt: isoDate,
  updatedAt: isoDate,
  authorId: z.string().nullable(),
  service: z.enum(serviceIds),
  related: z.array(z.string()).default([]),
});

const projectSchema = z.strictObject({
  title: z.string().min(5).max(70),
  description: z.string().min(60).max(170),
  client: z.string().nullable(),
  problem: z.string().min(20),
  built: z.string().min(20),
  result: z.strictObject({ text: z.string().min(10), evidence: z.string().min(5) }).nullable(),
  screenshots: z.array(
    z.strictObject({
      src: z.string().startsWith("/"),
      alt: z.string().min(5),
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
  ),
  technologies: z.array(z.string()).min(1),
  service: z.enum(serviceIds),
  publishedAt: isoDate,
  updatedAt: isoDate,
});

const legalSchema = z.strictObject({
  legalReview: z.enum(["necesar", "aprobat"]),
  updatedAt: isoDate,
});

export type Entry<Fields> = Fields & { slug: string; body: string };
export type Guide = Entry<z.infer<typeof guideSchema>>;
export type Project = Entry<z.infer<typeof projectSchema>>;
export type LegalDocument = Entry<z.infer<typeof legalSchema>>;

export function parseEntry<Schema extends z.ZodType>(
  schema: Schema,
  slug: string,
  source: string,
): Entry<z.infer<Schema>> {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(source);
  if (!match) throw new Error(`Missing frontmatter in ${slug}`);
  const result = schema.safeParse(parse(match[1] ?? ""));
  if (!result.success) {
    throw new Error(`Invalid frontmatter in ${slug}: ${z.prettifyError(result.error)}`);
  }
  return { ...(result.data as object), slug, body: match[2] ?? "" } as Entry<z.infer<Schema>>;
}

function readCollection<Schema extends z.ZodType>(
  schema: Schema,
  directory: string,
): Entry<z.infer<Schema>>[] {
  const absolute = path.join(process.cwd(), "src", directory);
  if (!existsSync(absolute)) return [];
  return readdirSync(absolute)
    .filter((file) => file.endsWith(".mdx"))
    .map((file) =>
      parseEntry(
        schema,
        file.replace(/\.mdx$/, ""),
        readFileSync(path.join(absolute, file), "utf8"),
      ),
    );
}

const newestFirst = (a: { publishedAt: string }, b: { publishedAt: string }) =>
  b.publishedAt.localeCompare(a.publishedAt);

export function getGuides(): Guide[] {
  return readCollection(guideSchema, "content/ghiduri").sort(newestFirst);
}

export function getProjects(): Project[] {
  const directory = fixturesEnabled ? "test/fixtures/proiecte" : "content/proiecte";
  return readCollection(projectSchema, directory).sort(newestFirst);
}

export function getLegalDocuments(): LegalDocument[] {
  return readCollection(legalSchema, "content/legal");
}

export function getLegalDocument(slug: string): LegalDocument {
  const document = getLegalDocuments().find((entry) => entry.slug === slug);
  if (!document) throw new Error(`Unknown legal document ${slug}`);
  return document;
}

export const contentSchemas = { guide: guideSchema, project: projectSchema, legal: legalSchema };
