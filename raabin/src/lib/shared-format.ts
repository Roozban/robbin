/**
 * Numbers and dates for both apps. The same file lives in yakhte/src/lib/shared-format.ts.
 * Persian uses Persian digits. Identifiers such as DOIs stay Latin at the call site.
 */

export type Lang = "en" | "fa";

const LOCALE: Record<Lang, string> = {
  en: "en-US",
  fa: "fa-IR",
};

const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";

export function toPersianDigits(value: string): string {
  return value.replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatNumber(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang]).format(value);
}

export function formatCompact(value: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang], {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatPlain(value: string, lang: Lang): string {
  return lang === "fa" ? toPersianDigits(value) : value;
}

export function formatDate(iso: string, lang: Lang): string {
  const date = new Date(iso);
  const locale = lang === "fa" ? "fa-IR-u-ca-persian" : "en-GB";
  return new Intl.DateTimeFormat(locale, {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export function formatPercent(fraction: number, lang: Lang): string {
  return new Intl.NumberFormat(LOCALE[lang], {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(fraction);
}
