import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["fr", "ar", "en"],
  defaultLocale: "fr",
  // PRD E13.1: French is the default; do not auto-switch on browser language.
  localeDetection: false,
});

export type Locale = (typeof routing.locales)[number];
export const rtlLocales: readonly Locale[] = ["ar"];
export const isRtl = (locale: string) => (rtlLocales as readonly string[]).includes(locale);
