import type { MetadataRoute } from "next";
import { aiSearchCrawlers, aiTrainingCrawlers, crawlerPolicy } from "@/config/crawlers";

export function buildRobots(
  production: boolean,
  siteUrl: string,
  policy = crawlerPolicy,
): MetadataRoute.Robots {
  if (!production) return { rules: { userAgent: "*", disallow: "/" } };
  const ruleFor = (userAgent: string[], decision: "allow" | "block") =>
    decision === "allow"
      ? { userAgent, allow: "/", disallow: "/api/" }
      : { userAgent, disallow: "/" };
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      ruleFor(aiSearchCrawlers, policy.aiSearch),
      ruleFor(aiTrainingCrawlers, policy.aiTraining),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
