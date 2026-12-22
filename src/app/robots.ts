import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { siteUrl } from "@/config/brand";
import { buildRobots } from "@/lib/seo/robots";

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  return buildRobots(process.env.SITE_ENV === "production", siteUrl);
}
