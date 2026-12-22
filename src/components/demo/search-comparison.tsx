import { ExampleTag } from "./window";

export function SearchComparison() {
  return (
    <div className="demo grid gap-4 text-ink">
      <figure className="rounded-lg bg-grey-200 p-5 sm:mr-[18%]">
        <figcaption className="mb-3 flex items-center justify-between gap-3 text-sm font-semibold">
          Înainte <ExampleTag />
        </figcaption>
        <p className="text-sm text-grey-700">numele-firmei-tale.ro/index.php?id=1</p>
        <p className="mt-1 text-xl font-semibold">Home</p>
        <p className="mt-1 text-grey-700">
          Bine ați venit pe pagina noastră. Meniu. Acasă. Despre…
        </p>
      </figure>
      <figure className="rounded-lg bg-paper p-5 shadow-window sm:ml-[8%] sm:p-7">
        <figcaption className="mb-3 flex items-center justify-between gap-3 text-sm font-semibold">
          După <ExampleTag />
        </figcaption>
        <p className="text-sm text-grey-700">numele-firmei-tale.ro › laptopuri</p>
        <p className="mt-1 font-display text-2xl leading-tight font-semibold text-brand">
          Magazin IT în Galați: laptopuri și accesorii
        </p>
        <p className="mt-2">
          Vezi ce avem în stoc, programul și adresa. Comanzi online sau la telefon.
        </p>
        <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-grey-200 pt-3 font-semibold text-brand">
          <li>Program</li>
          <li>Produse</li>
          <li>Cum ajungi</li>
        </ul>
      </figure>
    </div>
  );
}
