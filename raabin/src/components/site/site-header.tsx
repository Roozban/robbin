"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Globe, Menu, X } from "lucide-react";
import { useState } from "react";

import { RaabinMark } from "@/components/site/brand";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";
import { yakhteHref } from "@/lib/site-paths";
import { cn } from "@/lib/utils";

/**
 * The frame every page sits in.
 *
 * Kaggle's bones: a slim bar, product name on the leading edge, a flat row
 * of sections, account actions on the trailing edge. Yaakhté's skin: the
 * violet mark, the soft border, the rounded controls.
 *
 * Every spacing class in here is logical (ms/me/ps/pe), so the whole bar
 * mirrors when Persian sets dir="rtl" and nothing has to be re-laid out.
 */
export function SiteHeader() {
  const { t } = useLanguage();
  const pathname = usePathname();
  // The sheet stays open only for the path it was opened on, so a navigation
  // closes it without an effect.
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;

  const links = [
    { href: "/datasets", label: t.nav.datasets, external: false },
    { href: "/researchers", label: t.nav.researchers, external: false },
    { href: yakhteHref(), label: t.nav.annotate, external: true },
    { href: "/funding", label: t.nav.funding, external: false },
    { href: "/about", label: t.nav.about, external: false },
  ];

  return (
    <header className="bg-background/90 sticky top-0 z-40 border-b backdrop-blur">
      <a
        href="#content"
        className="bg-primary text-primary-foreground sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:rounded-lg focus:px-3 focus:py-2"
      >
        {t.common.skipToContent}
      </a>
      <PreviewBanner />

      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 rounded-lg py-1"
        >
          <RaabinMark className="size-7" />
          <span className="text-[15px] leading-none font-semibold tracking-tight">
            {t.app.short}
          </span>
        </Link>

        <nav className="ms-6 hidden items-center gap-1 md:flex">
          {links.map((link) => (
            <NavLink
              key={link.href}
              href={link.href}
              label={link.label}
              external={link.external}
              active={!link.external && pathname.startsWith(link.href)}
            />
          ))}
        </nav>

        <div className="ms-auto flex items-center gap-1.5">
          <LanguageToggle />

          <Button
            asChild
            variant="ghost"
            size="sm"
            className="hidden lg:inline-flex"
          >
            <Link href="/publish">{t.nav.publish}</Link>
          </Button>

          <Button asChild variant="outline" size="sm" className="hidden sm:inline-flex">
            <Link href="/login">{t.nav.login}</Link>
          </Button>

          <Button asChild size="sm" className="hidden sm:inline-flex">
            <Link href="/register">{t.nav.register}</Link>
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            className="md:hidden"
            aria-label={t.nav.menu}
            aria-expanded={open}
            onClick={() => setOpenPath(open ? null : pathname)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
      </div>

      {open ? (
        <nav className="bg-background border-t px-4 pt-2 pb-4 md:hidden">
          <ul className="flex flex-col">
            {[
              ...links,
              { href: "/publish", label: t.nav.publish, external: false },
              { href: "/login", label: t.nav.login, external: false },
              { href: "/register", label: t.nav.register, external: false },
            ].map((link) => (
              <li key={link.href}>
                {link.external ? (
                  <a
                    href={link.href}
                    className="hover:bg-muted block rounded-lg px-2.5 py-2.5 text-sm font-medium"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    href={link.href}
                    className="hover:bg-muted block rounded-lg px-2.5 py-2.5 text-sm font-medium"
                  >
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      ) : null}
    </header>
  );
}

function NavLink({
  href,
  label,
  active,
  external = false,
}: {
  href: string;
  label: string;
  active: boolean;
  external?: boolean;
}) {
  const className = cn(
    "rounded-lg px-2.5 py-1.5 text-sm font-medium transition",
    active
      ? "bg-accent text-accent-foreground"
      : "text-muted-foreground hover:bg-muted hover:text-foreground",
  );
  if (external) {
    return (
      <a href={href} className={className}>
        {label}
      </a>
    );
  }
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={className}>
      {label}
    </Link>
  );
}

/**
 * One click, two languages.
 *
 * The button shows the language you would switch *to*, in that language -
 * the convention every bilingual Iranian site uses, and the only version
 * that is readable to someone who cannot read the current one.
 */
function LanguageToggle() {
  const { t, toggle, lang } = useLanguage();

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={toggle}
      aria-label={t.nav.language}
      title={t.nav.language}
      className="gap-1.5"
    >
      <Globe className="size-4" />
      <span className={lang === "en" ? "font-[var(--font-persian)]" : undefined}>
        {t.nav.otherLanguage}
      </span>
    </Button>
  );
}

/**
 * The permanent reminder that none of this is live.
 *
 * It is a band rather than a badge tucked in a corner because the demo
 * will be screenshotted, and a screenshot of a page full of plausible
 * statistics should carry its own disclaimer.
 */
function PreviewBanner() {
  const { t } = useLanguage();

  return (
    <div
      className="bg-accent text-accent-foreground border-b text-center text-[11px] leading-none font-medium"
      title={t.app.previewBadgeTitle}
    >
      <p className="mx-auto max-w-7xl px-4 py-1.5">{t.app.previewBadge}</p>
    </div>
  );
}
