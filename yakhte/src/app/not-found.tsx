import Link from "next/link";

import { strings } from "@/lib/strings";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
      <h1 className="text-lg font-semibold">{strings.common.error}</h1>
      <Link href="/" className="text-primary text-sm hover:underline">
        {strings.nav.library}
      </Link>
    </main>
  );
}
