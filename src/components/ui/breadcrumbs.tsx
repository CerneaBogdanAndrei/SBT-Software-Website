import Link from "next/link";
import type { Crumb } from "@/lib/seo/breadcrumbs";

export function Breadcrumbs({
  crumbs,
  tone = "light",
}: {
  crumbs: Crumb[];
  tone?: "light" | "ink";
}) {
  if (crumbs.length < 2) return null;
  return (
    <nav
      aria-label="Fir de navigare"
      className={tone === "ink" ? "on-ink bg-ink text-paper" : "bg-paper text-ink"}
    >
      <ol className="container-site flex flex-wrap items-center gap-x-2 text-sm">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.path} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="py-3 font-semibold">
                  {crumb.name}
                </span>
              ) : (
                <>
                  <Link
                    href={crumb.path}
                    className="inline-flex min-h-11 items-center underline underline-offset-4"
                  >
                    {crumb.name}
                  </Link>
                  <span aria-hidden="true">/</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
