"use client";

import Link from "next/link";

import { useStrings } from "@/lib/i18n";

export default function NotFound() {
  const t = useStrings();
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-lg font-semibold">{t.common.error}</h1>
      <Link href="/" className="text-primary text-sm hover:underline">
        {t.nav.library}
      </Link>
    </main>
  );
}
