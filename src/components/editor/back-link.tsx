"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { strings } from "@/lib/strings";

/** Back to the library, from any editor. */
export function BackLink() {
  return (
    <Link
      href="/"
      className="text-muted-foreground hover:text-foreground flex shrink-0 items-center gap-1.5 text-sm"
    >
      <ArrowLeft className="size-4" />
      {strings.editor.back}
    </Link>
  );
}
