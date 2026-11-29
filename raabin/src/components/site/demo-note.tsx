"use client";

import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** The one sentence that marks the preview. Use this instead of a local wording. */
export function DemoNote({ className }: { className?: string }) {
  const { t } = useLanguage();
  return <span className={cn("text-muted-foreground block text-xs leading-relaxed", className)}>{t.common.demoNote}</span>;
}
