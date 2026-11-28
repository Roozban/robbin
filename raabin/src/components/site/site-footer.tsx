"use client";

import Link from "next/link";

import { PublishLink } from "@/components/auth/publish-link";
import { YakhteLink } from "@/components/auth/yakhte-link";
import { RaabinMark } from "@/components/site/brand";
import { useLanguage } from "@/lib/i18n";
import { formatPlain } from "@/lib/format";
import { yakhteHref } from "@/lib/site-paths";

export function SiteFooter() {
  const { t, lang } = useLanguage();

  const columns = [
    {
      heading: t.footer.product,
      links: [
        { href: "/datasets", label: t.nav.datasets },
        { href: "/researchers", label: t.nav.researchers },
        { href: "/me/publish", label: t.nav.publish, publish: true },
        { href: yakhteHref(), label: t.nav.annotate, external: true },
        { href: "/funding", label: t.nav.funding },
      ],
    },
    {
      heading: t.footer.resources,
      links: [
        { href: "/about#docs", label: t.footer.docs },
        { href: "/about#licences", label: t.footer.licences },
        { href: "/about#terms", label: t.footer.terms },
        { href: "/about#privacy", label: t.footer.privacy },
      ],
    },
    {
      heading: t.footer.organisation,
      links: [
        { href: "/about", label: t.nav.about },
        { href: "/about#team", label: t.footer.team },
        { href: "/about#contact", label: t.footer.contact },
      ],
    },
  ];

  return (
    <footer className="bg-card mt-16 border-t">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.6fr_repeat(3,1fr)]">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <RaabinMark className="size-7" />
            <span className="text-[15px] font-semibold tracking-tight">
              {t.app.short}
            </span>
          </div>
          <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
            {t.footer.blurb}
          </p>
        </div>

        {columns.map((column) => (
          <div key={column.heading}>
            <h2 className="text-xs font-semibold tracking-wide uppercase">
              {column.heading}
            </h2>
            <ul className="mt-3 space-y-2">
              {column.links.map((link, index) => (
                <li key={`${link.href}-${index}`}>
                  {"external" in link && link.external ? (
                    <YakhteLink className="text-muted-foreground hover:text-foreground text-sm transition">
                      {link.label}
                    </YakhteLink>
                  ) : "publish" in link && link.publish ? (
                    <PublishLink className="text-muted-foreground hover:text-foreground text-sm transition">
                      {link.label}
                    </PublishLink>
                  ) : (
                    <Link
                      href={link.href}
                      className="text-muted-foreground hover:text-foreground text-sm transition"
                    >
                      {link.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t">
        <div className="text-muted-foreground mx-auto flex w-full max-w-7xl flex-col gap-1 px-4 py-5 text-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            {formatPlain("2026", lang)} {t.footer.rights}
          </p>
          <p>{t.footer.poweredBy}</p>
        </div>
      </div>
    </footer>
  );
}
