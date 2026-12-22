"use client";

import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main id="continut" className="container-site py-20">
      <h1 className="display-2">Pagina nu s-a putut încărca</h1>
      <p className="mt-4 mb-6 text-lg">
        Încearcă din nou. Dacă problema continuă, revino mai târziu.
      </p>
      <Button onClick={reset}>Încearcă din nou</Button>
    </main>
  );
}
