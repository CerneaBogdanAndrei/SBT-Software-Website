import { SiteCheckForm } from "@/components/forms/site-check-form";
import { SitePage } from "@/components/layout/site-page";
import { PageHero } from "@/components/sections/page-hero";
import { CheckList } from "@/components/ui/check-list";
import { quoteHref } from "@/lib/quote-link";
import { pageMetadata } from "@/lib/seo/metadata";
import { checkIds, checkTexts } from "@/lib/site-check/report";

export const metadata = pageMetadata("verificare-site");

export default function SiteCheckPage() {
  return (
    <SitePage page="verificare-site">
      <PageHero
        title="Verifică-ți site-ul gratuit"
        lead={
          <p>
            Scrie adresa și vezi în câteva secunde ce merge și ce nu. Rezultatul apare aici, fără să
            ne lași date de contact.
          </p>
        }
      />
      <div className="container-site py-12 lg:py-16">
        <div className="max-w-[54rem]">
          <noscript>
            <p className="mb-6 rounded-md bg-grey-100 p-4 font-semibold">
              Verificarea are nevoie de JavaScript. Îl poți porni din setările browserului.
            </p>
          </noscript>
          <SiteCheckForm auditHref={quoteHref("seo")} />
        </div>
      </div>
      <section aria-labelledby="ce-verificam" className="bg-grey-100">
        <div className="container-site grid gap-8 section-y lg:grid-cols-[1fr_1.6fr] lg:gap-14">
          <div>
            <h2 id="ce-verificam" className="display-2">
              Ce verificăm
            </h2>
            <p className="mt-4 max-w-[44ch]">
              Deschidem o singură pagină, respectăm robots.txt și nu rulăm scripturile site-ului.
              Dacă pagina ta se construiește numai din JavaScript, unele elemente pot apărea ca
              lipsă.
            </p>
          </div>
          <CheckList items={checkIds.map((id) => checkTexts[id].label)} />
        </div>
      </section>
    </SitePage>
  );
}
