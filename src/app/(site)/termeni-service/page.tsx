import { LegalPage } from "@/components/sections/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("termeni-service");

export default function RepairTermsPage() {
  return <LegalPage id="termeni-service" />;
}
