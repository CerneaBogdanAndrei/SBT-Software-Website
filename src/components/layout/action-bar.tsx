import { brand } from "@/config/brand";
import { pages, type PageId } from "@/config/pages";
import { ButtonLink } from "@/components/ui/button";
import { CallButton, WhatsAppButton } from "@/components/ui/contact-buttons";
import { quoteHref } from "@/lib/quote-link";

export function StickyActionBar({ page }: { page: PageId }) {
  const { audience, service } = pages[page];
  const showsContact = audience === "consumer" && (brand.phone !== null || brand.whatsapp !== null);
  return (
    <div
      role="region"
      aria-label="Acțiuni rapide"
      className="action-bar sticky bottom-0 z-20 grid auto-cols-fr grid-flow-col gap-2 border-t-2 border-ink bg-paper px-3 pt-2 lg:hidden"
    >
      {showsContact ? (
        <>
          <CallButton page={page} service={service} tone="accent" label="Sună" />
          <WhatsAppButton page={page} service={service} tone="ink" label="WhatsApp" />
        </>
      ) : (
        <ButtonLink href={quoteHref(page)} tone="accent">
          {audience === "consumer" ? "Descrie problema" : "Cere ofertă"}
        </ButtonLink>
      )}
    </div>
  );
}
