import type { ReactNode } from "react";
import type { PageId } from "@/config/pages";
import { Breadcrumbs, type BreadcrumbTone } from "@/components/ui/breadcrumbs";
import { JsonLd } from "@/components/ui/json-ld";
import { crumbsFor, type Crumb } from "@/lib/seo/breadcrumbs";
import { breadcrumbSchema, type SchemaNode } from "@/lib/seo/structured-data";
import { ThemeEffects } from "@/components/theme/theme-effects";
import { AnalyticsScript } from "@/lib/analytics/script";
import { StickyActionBar } from "./action-bar";
import { Footer } from "./footer";
import { Header } from "./header";

const quietPages: ReadonlySet<PageId> = new Set([
  "oferta",
  "contact",
  "preturi",
  "verificare-site",
  "confidentialitate",
  "cookies",
  "termeni",
  "termeni-service",
]);

export function SitePage({
  page,
  children,
  schemas = [],
  trail = [],
  breadcrumbTone = "accent",
}: {
  page: PageId;
  children: ReactNode;
  schemas?: SchemaNode[];
  trail?: Crumb[];
  breadcrumbTone?: BreadcrumbTone;
}) {
  const crumbs = [...crumbsFor(page), ...trail];
  const nodes = crumbs.length > 1 ? [breadcrumbSchema(crumbs), ...schemas] : schemas;
  return (
    <>
      <Header current={page} />
      <main id="continut" tabIndex={-1} className="outline-none">
        <Breadcrumbs crumbs={crumbs} tone={breadcrumbTone} />
        {children}
      </main>
      <Footer page={page} />
      {page === "contact" ? null : <StickyActionBar page={page} />}
      {quietPages.has(page) ? null : <ThemeEffects />}
      <AnalyticsScript />
      {nodes.length > 0 ? <JsonLd nodes={nodes} /> : null}
    </>
  );
}
