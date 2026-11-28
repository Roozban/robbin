import type { Dictionary } from "./strings";
import type { Lang } from "./i18n";

/**
 * Every number, date and file size the user sees goes through this module.
 *
 * Why one place: Persian is written with its own digits (۰۱۲۳۴۵۶۷۸۹), and a
 * page that mixes "۲۴٬۸۵۰ بازدید" with "8,420 دریافت" looks broken to a
 * Persian reader. `Intl` already knows how to do this; the point of the
 * module is that no component formats a number any other way.
 */

const LOCALE: Record<Lang, string> = {
  en: "en-US",
  // `fa-IR` gives Persian digits and the Persian thousands separator.
  fa: "fa-IR",
};

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang]).format(value);
}

/** 8420 -> "8.4K". Used where a stat has to fit in a card. */
export function formatCompact(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang], {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

/**
 * Persian digits for a string that is already assembled, such as a DOI or a
 * version number. Dates and counts should use the functions above instead.
 */
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toPersianDigits(value: string): string {
  return value.replace(/\d/g, (d) => PERSIAN_DIGITS[Number(d)]);
}

/** Localises a plain numeric string without re-grouping it. */
export function formatPlain(value: string, lang: Lang): string {
  return lang === "fa" ? toPersianDigits(value) : value;
}

export function formatDate(iso: string, lang: Lang): string {
  const date = new Date(iso);
  // The Persian site gets the Persian (Jalali) calendar, which is what a
  // reader in Iran expects to see on a publication date.
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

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
  const value = new Intl.NumberFormat(LOCALE[lang], {
    maximumFractionDigits: 1,
  }).format(gigabytes);
  return `${value} ${lang === "fa" ? "گیگابایت" : "GB"}`;
}

/** Money for the funding pages. The fixtures are in US dollars. */
export function formatMoney(amount: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang], {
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

export function formatPercent(fraction: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang], {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(fraction);
}
