import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Icon } from "@/components/ui/icon";
import { pages, type PageId } from "@/config/pages";

export const metadata: Metadata = {
  title: { absolute: "Pagina nu există" },
  robots: { index: false, follow: true },
};

const suggestions: PageId[] = ["home", "site", "software", "service", "contact"];

export default function NotFound() {
  return (
    <>
      <Header current={null} />
      <main id="continut" tabIndex={-1} className="bg-accent outline-none">
        <div className="container-site py-14 lg:py-24">
          <p className="text-[clamp(6rem,30vw,20rem)] leading-[0.8] font-black [font-stretch:125%]">
            404
          </p>
          <h1 className="mt-8 display-2">Pagina nu există</h1>
          <p className="mt-3 max-w-[50ch] text-lg">
            Adresa e greșită sau pagina a fost mutată. Poate cauți una dintre acestea:
          </p>
          <ul className="mt-8 border-b-2 border-ink">
            {suggestions.map((id) => (
              <li key={id} className="border-t-2 border-ink">
                <Link
                  href={pages[id].path}
                  className="flex min-h-14 items-center justify-between py-3 text-lg font-bold hover:bg-accent-deep"
                >
                  {pages[id].name}
                  <Icon name="arrow" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <Footer page={null} />
    </>
  );
}
