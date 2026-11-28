"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

import { useLanguage } from "@/lib/i18n";

/** Static export titles are English. This replaces them after the language is known. */
export function DocumentTitle() {
  const { t, lang } = useLanguage();
  const pathname = usePathname();

  useEffect(() => {
    const path = pathname.replace(/\/$/, "") || "/";
    let page = t.app.name;
    if (path.includes("/datasets")) page = t.datasets.title;
    else if (path.includes("/researchers")) page = t.researcher.directoryTitle;
    else if (path.includes("/funding")) page = t.funding.title;
    else if (path.includes("/about")) page = t.about.title;
    else if (path.includes("/login")) page = t.auth.loginTitle;
    else if (path.includes("/me/publish")) page = t.me.publish;
    else if (path.includes("/me")) page = t.me.title;
    document.title = path === "/" ? t.app.name : `${page} - ${t.app.short}`;
  }, [pathname, lang, t]);

  return null;
}
