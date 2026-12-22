import type { Metadata } from "next";
import Link from "next/link";
import { AdminApp } from "@/components/admin/admin-app";
import { Wordmark } from "@/components/layout/wordmark";
import { brand } from "@/config/brand";

export const metadata: Metadata = {
  title: `Administrare | ${brand.name}`,
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return (
    <div className="admin-shell min-h-dvh">
      <header className="border-b border-grey-200">
        <div className="container-site flex min-h-16 items-center">
          <Link href="/" prefetch={false} className="inline-flex min-h-11 items-center">
            <Wordmark />
            <span className="sr-only">, pagina principală</span>
          </Link>
        </div>
      </header>
      <main id="continut" tabIndex={-1} className="container-site py-10 outline-none">
        <AdminApp />
      </main>
    </div>
  );
}
