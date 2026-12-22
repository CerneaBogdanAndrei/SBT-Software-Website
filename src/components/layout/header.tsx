import Link from "next/link";
import { mainNavigation } from "@/config/navigation";
import { isPublished, pages, type PageId } from "@/config/pages";
import { ButtonLink } from "@/components/ui/button";
import { CallButton, WhatsAppButton } from "@/components/ui/contact-buttons";
import { Icon } from "@/components/ui/icon";
import { offerHrefFrom } from "@/lib/quote-link";
import { ModeToggle } from "./mode-toggle";
import { Wordmark } from "./wordmark";

const menuId = "meniu-mobil";

export function Header({ current }: { current: PageId | null }) {
  const links = mainNavigation.filter((item) => isPublished(item.page));
  return (
    <header className="site-header sticky top-0 z-30 border-b border-grey-200 bg-paper">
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
                  className="inline-flex min-h-16 items-center px-3 text-base font-semibold whitespace-nowrap transition-colors duration-150 hover:text-brand hover:underline hover:underline-offset-8 aria-[current=page]:shadow-[inset_0_-3px_0_var(--color-brand)] xl:px-4"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <ModeToggle />
          <ButtonLink href={offerHrefFrom(current)} className="hidden! sm:inline-flex!">
            Cere ofertă
          </ButtonLink>
          <button
            type="button"
            popoverTarget={menuId}
            className="inline-flex min-h-12 items-center gap-2 rounded-md border border-grey-500 px-3.5 font-bold transition-colors duration-150 hover:bg-accent lg:hidden"
          >
            <Icon name="menu" className="size-5 max-[26rem]:hidden" />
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
      <div className="container-site flex min-h-16 shrink-0 items-center justify-between">
        <Wordmark />
        <button
          type="button"
          popoverTarget={menuId}
          popoverTargetAction="hide"
          className="inline-flex min-h-12 items-center gap-2 rounded-md border border-ink px-3.5 font-bold hover:bg-paper"
        >
          <Icon name="close" />
          Închide
        </button>
      </div>
      <nav aria-label="Meniu mobil" className="container-site">
        <ul>
          {links.map((item) => (
            <li key={item.page} className="border-t border-ink/20 first:border-t-0">
              <Link
                href={pages[item.page].path}
                aria-current={current === item.page ? "page" : undefined}
                className="flex min-h-16 items-center py-3 display-3 aria-[current=page]:underline aria-[current=page]:decoration-4 aria-[current=page]:underline-offset-8"
              >
                {item.label}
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
