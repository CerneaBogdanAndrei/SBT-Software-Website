import { brand } from "@/config/brand";
import type { PageId } from "@/config/pages";
import type { ServiceId } from "@/config/services";
import { formatPhone, telHref, whatsappHref } from "@/lib/contact-links";
import { buttonClass, type ButtonTone } from "./button";
import { Icon } from "./icon";

type ContactButtonProps = {
  page: PageId;
  service?: ServiceId | null;
  tone?: ButtonTone;
  className?: string;
  label?: string;
};

export function CallButton({ page, service, tone = "ink", className, label }: ContactButtonProps) {
  if (!brand.phone) return null;
  return (
    <a
      href={telHref(brand.phone)}
      data-event="call_click"
      data-page={page}
      data-service={service ?? undefined}
      className={buttonClass(tone, className)}
    >
      <Icon name="phone" />
      {label ?? `Sună: ${formatPhone(brand.phone)}`}
    </a>
  );
}

export function WhatsAppButton({
  page,
  service,
  tone = "outline",
  className,
  label = "Scrie pe WhatsApp",
}: ContactButtonProps) {
  if (!brand.whatsapp) return null;
  return (
    <a
      href={whatsappHref(brand.whatsapp)}
      data-event="whatsapp_click"
      data-page={page}
      data-service={service ?? undefined}
      rel="noopener"
      className={buttonClass(tone, className)}
    >
      <Icon name="chat" />
      {label}
    </a>
  );
}
