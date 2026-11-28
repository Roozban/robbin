"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { useStrings } from "@/lib/i18n";

/** Back to the library, from any editor. */
export function BackLink() {
  const t = useStrings();
  return (
    <Link
      href="/"
      className="text-muted-foreground hover:text-foreground flex shrink-0 items-center gap-1.5 text-sm"
    >
      <ArrowLeft className="size-4" />
      {t.editor.back}
    </Link>
  );
}
