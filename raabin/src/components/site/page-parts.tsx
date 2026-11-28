"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { useLanguage } from "@/lib/i18n";
import { formatNumber, formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

/** The one place the page width and gutter are decided. 16px on a phone. */
export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-7xl px-4 sm:px-6", className)}>
      {children}
    </div>
  );
}

/**
 * Breadcrumbs.
 *
 * The chevron carries direction, so it gets `data-flip-rtl` and is
 * mirrored by the rule in globals.css. Without that it points out of the
 * trail in Persian.
 */
export function Breadcrumbs({
  items,
}: {
  items: { href?: string; label: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="text-muted-foreground flex flex-wrap items-center gap-1 text-xs">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center gap-1">
            {index > 0 ? (
              <ChevronRight
                className="size-3.5 shrink-0 opacity-60"
                data-flip-rtl
                aria-hidden="true"
              />
            ) : null}
            {item.href ? (
              <Link href={item.href} className="hover:text-foreground transition">
                {item.label}
              </Link>
            ) : (
              <span className="text-foreground truncate font-medium">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function SectionHeading({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div className="max-w-2xl">
        <h2 className="font-heading text-xl font-semibold tracking-tight sm:text-2xl">
          {title}
        </h2>
        {body ? (
          <p className="text-muted-foreground mt-1.5 text-sm">{body}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

/**
 * One figure with its label. Used in the home stat band, the dataset stat
 * row and the researcher counter row, so they are typographically the same
 * thing in all three places.
 */
export function Stat({
  value,
  label,
  hint,
  className,
}: {
  value: string;
  label: string;
  hint?: string;
  className?: string;
}) {
  return (
    <div className={cn("text-start", className)} title={hint}>
      <div className="font-heading text-xl font-semibold tracking-tight tabular-nums sm:text-2xl">
        {value}
      </div>
      <div className="text-muted-foreground mt-0.5 text-xs">{label}</div>
    </div>
  );
}

/** Numeric sibling of Stat, for the common case of a raw count. */
export function NumberStat({
  value,
  label,
  className,
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const { lang } = useLanguage();
  return (
    <Stat value={formatNumber(value, lang)} label={label} className={className} />
  );
}

/**
 * Progress bar for the funding pages.
 *
 * The fill is set with an inline width because the value is data, not a
 * design token. `dir` is inherited, so the bar fills from the correct edge
 * in Persian without a second rule.
 */
export function ProgressBar({
  fraction,
  className,
  label,
}: {
  fraction: number;
  className?: string;
  label?: string;
}) {
  const { t, lang } = useLanguage();
  const clamped = Math.min(1, Math.max(0, fraction));

  return (
    <div
      className={cn("bg-muted h-2 w-full overflow-hidden rounded-full", className)}
      role="progressbar"
      aria-label={label ?? t.funding.progress}
      aria-valuenow={Math.round(clamped * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuetext={formatPercent(clamped, lang)}
    >
      <div
        className="bg-primary h-full rounded-full transition-[width]"
        style={{ width: `${clamped * 100}%` }}
      />
    </div>
  );
}

/**
 * The quiet note used wherever the demo would otherwise imply something
 * is live: funding, discussion, the citation sample.
 */
export function Notice({
  title,
  body,
  icon,
  className,
}: {
  title: string;
  body?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "border-border bg-muted/50 flex gap-2.5 rounded-xl border p-3.5 text-sm",
        className,
      )}
    >
      {icon ? (
        <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      ) : null}
      <div className="min-w-0">
        <p className="font-medium">{title}</p>
        {body ? (
          <p className="text-muted-foreground mt-1 leading-relaxed">{body}</p>
        ) : null}
      </div>
    </div>
  );
}

/** Page title block shared by the index pages. */
export function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="border-b">
      <Container className="py-8 sm:py-10">
        <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
          {title}
        </h1>
        {subtitle ? (
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm sm:text-base">
            {subtitle}
          </p>
        ) : null}
        {children}
      </Container>
    </div>
  );
}
