"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { readDemoResearcher } from "@/lib/review-model";

export function YakhteBar() {
  const { t, lang, toggle } = useLanguage();
  const session = readDemoResearcher();
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
  const raabin = base.endsWith("/yakhte") ? base.slice(0, -"/yakhte".length) || "/" : "/";

  return (
    <header className="border-border bg-card flex h-12 shrink-0 items-center gap-2 border-b px-3">
      <a href={raabin} className="text-sm font-medium hover:underline">
        {t.shell.back}
      </a>
      <span className="text-muted-foreground text-sm">/</span>
      <span className="text-sm font-semibold">{t.app.name}</span>
      <div className="ms-auto flex items-center gap-1">
        <Button type="button" variant="ghost" size="sm" onClick={toggle} aria-label={t.shell.language}>
          <span className="hidden sm:inline">{lang === "en" ? "فارسی" : "English"}</span>
          <span className="sm:hidden">{lang === "en" ? "فا" : "EN"}</span>
        </Button>
        {session ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              try {
                window.localStorage.removeItem("raabin.demo.session");
              } catch {
                // Still leave the tool.
              }
              window.location.href = raabin;
            }}
          >
            {t.shell.signOut}
          </Button>
        ) : (
          <a href={`${raabin}login/`} className="text-sm font-medium hover:underline">
            {t.shell.signIn}
          </a>
        )}
      </div>
      <DocumentTitle />
    </header>
  );
}

function DocumentTitle() {
  const { t, lang } = useLanguage();
  const pathname = usePathname();
  useEffect(() => {
    const path = pathname.replace(/\/$/, "") || "/";
    const page = path.includes("/review")
      ? t.nav.editor
      : path.includes("/editor")
        ? t.nav.editor
        : t.nav.library;
    document.title = `${page} - ${t.app.name}`;
  }, [pathname, lang, t]);
  return null;
}
