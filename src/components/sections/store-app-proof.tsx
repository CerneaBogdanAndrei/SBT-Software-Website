import Image from "next/image";
import Link from "next/link";
import { pages } from "@/config/pages";
import { storeAppScreenshots } from "@/config/store-app";

export function StoreAppProof() {
  if (storeAppScreenshots.length === 0) return null;
  return (
    <section aria-labelledby="dovada-titlu" className="border-y-2 border-ink bg-grey-100">
      <div className="container-site section-y">
        <h2 id="dovada-titlu" className="max-w-[18ch] display-2">
          Aplicația noastră de gestiune pentru magazine
        </h2>
        <p className="mt-4 max-w-[56ch] text-lg">
          Ține stocurile și vânzările într-un singur loc. Am construit-o noi și o lansăm acum.{" "}
          <Link href={pages.gestiune.path} className="font-bold underline underline-offset-4">
            Vezi programul de gestiune
          </Link>
        </p>
        <ScreenshotList />
      </div>
    </section>
  );
}

export function ScreenshotList() {
  return (
    <ul className="mt-10 grid gap-6 md:grid-cols-2">
      {storeAppScreenshots.map((shot) => (
        <li key={shot.src}>
          <figure>
            <Image
              src={shot.src}
              width={shot.width}
              height={shot.height}
              alt={shot.alt}
              sizes="(min-width: 768px) 50vw, 100vw"
              className="h-auto w-full border-2 border-ink"
            />
            <figcaption className="mt-2 text-sm text-grey-700">{shot.caption}</figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
