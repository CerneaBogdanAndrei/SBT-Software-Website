import { LegalPage } from "@/components/sections/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("confidentialitate");

export default function ConfidentialityPage() {
  return <LegalPage id="confidentialitate" />;
}
