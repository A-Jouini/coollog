// E13.1: locale-aware formatting. Arabic uses Latin digits (nu-latn) for prices to avoid ambiguity.
const tag = (locale: string) => (locale === "ar" ? "ar-TN-u-nu-latn" : locale === "fr" ? "fr-TN" : "en-GB");

export function formatNumber(value: number, locale: string, maximumFractionDigits = 1) {
  return new Intl.NumberFormat(tag(locale), { maximumFractionDigits }).format(value);
}

/** Price in dinars (DT) per tonne-month. TND has 3 decimals but prices are shown without. */
export function formatDt(value: number, locale: string) {
  return `${formatNumber(value, locale, 0)} DT`;
}

export function formatDate(date: Date, locale: string) {
  return new Intl.DateTimeFormat(tag(locale), { dateStyle: "medium", timeZone: "Africa/Tunis" }).format(date);
}
