import Link from "next/link";
import { mainNavigation } from "@/config/navigation";
import { isPublished, pages, type PageId } from "@/config/pages";
import { ButtonLink } from "@/components/ui/button";
import { CallButton, WhatsAppButton } from "@/components/ui/contact-buttons";
import { Icon } from "@/components/ui/icon";
import { offerHrefFrom } from "@/lib/quote-link";
import { Wordmark } from "./wordmark";

const menuId = "meniu-mobil";

export function Header({ current }: { current: PageId | null }) {
  const links = mainNavigation.filter((item) => isPublished(item.page));
  return (
    <header className="site-header sticky top-0 z-30 border-b-2 border-ink bg-paper">
      <div className="container-site flex min-h-16 items-center justify-between gap-4">
        <Link href="/" className="inline-flex min-h-11 items-center">
          <Wordmark />
          <span className="sr-only">, pagina principală</span>
        </Link>
        <nav aria-label="Navigare principală" className="hidden lg:block">
          <ul className="flex items-stretch">
            {links.map((item) => (
              <li key={item.page}>
                <Link
                  href={pages[item.page].path}
                  aria-current={current === item.page ? "page" : undefined}
                  className="inline-flex min-h-16 items-center px-3 text-base font-semibold whitespace-nowrap transition-colors duration-150 hover:bg-accent aria-[current=page]:shadow-[inset_0_-6px_0_var(--color-accent)] xl:px-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ButtonLink
            href={offerHrefFrom(current)}
            tone="accent"
            className="hidden! sm:inline-flex!"
          >
            Cere ofertă
          </ButtonLink>
          <button
            type="button"
            popoverTarget={menuId}
            className="inline-flex min-h-12 items-center gap-2 border-2 border-ink px-3.5 font-bold transition-colors duration-150 hover:bg-ink hover:text-paper lg:hidden"
          >
            <Icon name="menu" className="size-5 max-[22rem]:hidden" />
            Meniu
          </button>
        </div>
      </div>
      <MobileMenu current={current} links={links} />
    </header>
  );
}

function MobileMenu({
  current,
  links,
}: {
  current: PageId | null;
  links: ReadonlyArray<{ page: PageId; label: string }>;
}) {
  return (
    <div
      id={menuId}
      popover="auto"
      className="mobile-menu flex-col overflow-y-auto bg-accent text-ink"
    >
      <div className="container-site flex min-h-16 shrink-0 items-center justify-between border-b-2 border-ink">
        <Wordmark />
        <button
          type="button"
          popoverTarget={menuId}
          popoverTargetAction="hide"
          className="inline-flex min-h-12 items-center gap-2 border-2 border-ink px-3.5 font-bold hover:bg-ink hover:text-paper"
        >
          <Icon name="close" />
          Închide
        </button>
      </div>
      <nav aria-label="Meniu mobil" className="container-site">
        <ul>
          {links.map((item) => (
            <li key={item.page} className="border-b-2 border-ink">
              <Link
                href={pages[item.page].path}
                aria-current={current === item.page ? "page" : undefined}
                className="flex min-h-16 items-center justify-between py-3 display-3 aria-[current=page]:underline aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-8"
              >
                {item.label}
                <Icon name="arrow" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="container-site mt-auto grid gap-3 py-6">
        <ButtonLink href={offerHrefFrom(current)} tone="ink">
          Cere ofertă
        </ButtonLink>
        <CallButton page={current ?? "home"} tone="outline" />
        <WhatsAppButton page={current ?? "home"} tone="outline" />
      </div>
    </div>
  );
}
