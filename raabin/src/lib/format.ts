import {
  formatCompact,
  formatDate,
  formatNumber,
  formatPercent,
  formatPlain,
  toPersianDigits,
} from "./shared-format";
import type { Dictionary } from "./strings";
import type { Lang } from "./i18n";

export {
  formatCompact,
  formatDate,
  formatNumber,
  formatPercent,
  formatPlain,
  toPersianDigits,
};

export function formatMonthYear(iso: string, lang: Lang): string {
  const date = new Date(iso);
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
  }).format(date);
}

/**
 * "3 months ago", in the reader's language.
 *
 * Deliberately coarse and deliberately computed against a fixed date: the
 * fixtures are frozen, and a demo that says "updated 0 days ago" because
 * the clock moved is worse than one that says "3 months ago" forever.
 */
export const FIXTURE_TODAY = new Date("2026-11-28T00:00:00Z");

export function relativeTime(
  iso: string,
  lang: Lang,
  t: Dictionary,
): string {
  const then = new Date(iso).getTime();
  const days = Math.max(
    0,
    Math.round((FIXTURE_TODAY.getTime() - then) / 86_400_000),
  );

  // `daysAgo` interpolates a Latin numeral. Persian digits are applied
  // afterwards, the same way months and years are. Parsing the already
  // formatted Persian string back through `Number` yields NaN.
  if (days < 45) return withNumber(t.time.daysAgo, days, lang);

  const months = Math.round(days / 30);
  if (months < 18) return withNumber(t.time.monthsAgo, months, lang);

  return withNumber(t.time.yearsAgo, Math.round(days / 365), lang);
}

/**
 * The dictionary functions take a number and build a sentence around it, so
 * the digits they interpolate are Latin. For Persian the number is swapped
 * afterwards - cheaper than threading a formatter through every string.
 */
function withNumber(
  fn: (n: number) => string,
  n: number,
  lang: Lang,
): string {
  const text = fn(n);
  return lang === "fa" ? toPersianDigits(text) : text;
}

/** Same treatment for any dictionary function that interpolates numbers. */
export function localiseDigits(text: string, lang: Lang): string {
  return lang === "fa" ? toPersianDigits(text) : text;
}

/** Bytes as the research community writes them: GB, with one decimal. */
export function formatSize(gigabytes: number, lang: Lang): string {
  if (gigabytes < 1) {
    const mb = Math.round(gigabytes * 1024);
    return `${formatNumber(mb, lang)} ${lang === "fa" ? "مگابایت" : "MB"}`;
  }
  const value = formatNumber(Math.round(gigabytes * 10) / 10, lang);
  return `${value} ${lang === "fa" ? "گیگابایت" : "GB"}`;
}

/** Money for the funding pages. The fixtures are in US dollars. */
export function formatMoney(amount: number, lang: Lang): string {
  return new Intl.NumberFormat(lang === "fa" ? "fa-IR" : "en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Sample pledge amounts in the Persian form. One toman is ten rial.
 * These are not a conversion of the US-dollar fixture totals.
 */
export function formatToman(toman: number, lang: Lang): string {
  const digits = formatNumber(toman, lang);
  return `${digits} ${lang === "fa" ? "تومان" : "toman"}`;
}

export function formatRial(rial: number, lang: Lang): string {
  const digits = formatNumber(rial, lang);
  return `${digits} ${lang === "fa" ? "ریال" : "rial"}`;
}
