import { LegalPage } from "@/components/sections/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("termeni");

export default function TermsPage() {
  return <LegalPage id="termeni" />;
}
