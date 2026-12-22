import { OfferBuilder } from "@/components/forms/offer-builder";
import { SitePage } from "@/components/layout/site-page";
import { PageHero } from "@/components/sections/page-hero";
import { brand } from "@/config/brand";
import { pageMetadata } from "@/lib/seo/metadata";

export const metadata = pageMetadata("oferta");

export default function OfferPage() {
  return (
    <SitePage page="oferta">
      <PageHero
        title="Alege ce ai nevoie și cere oferta"
        lead={
          <p>
            Bifează produsele și serviciile. Mesajul se scrie singur, iar tu îl poți completa
            înainte să îl trimiți.
          </p>
        }
      />
      <OfferBuilder
        contact={{ phone: brand.phone, email: brand.email }}
        whatsapp={brand.whatsapp}
        brandName={brand.name}
      />
    </SitePage>
  );
}
