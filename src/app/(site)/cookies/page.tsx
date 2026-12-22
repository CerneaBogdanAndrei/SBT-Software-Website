import { LegalPage } from "@/components/sections/legal-page";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("cookies");

export default function CookiesPage() {
  return <LegalPage id="cookies" />;
}
