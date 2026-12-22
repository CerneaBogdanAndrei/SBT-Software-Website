export function AnalyticsScript() {
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC;
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!src || !websiteId) return null;
  return <script defer src={src} data-website-id={websiteId} data-exclude-search="true" />;
}
