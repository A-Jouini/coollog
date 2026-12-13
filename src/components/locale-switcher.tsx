"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const short: Record<string, string> = { fr: "Fr", ar: "ع", en: "En" };
const names: Record<string, string> = { fr: "Français", ar: "العربية", en: "English" };

export function LocaleSwitcher() {
  const t = useTranslations("common");
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("language")} className="locales">
      {routing.locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          lang={l}
          hrefLang={l}
          aria-label={names[l]}
          title={names[l]}
          aria-current={l === current ? "true" : undefined}
          className={cn("locale")}
        >
          <span aria-hidden="true">{short[l]}</span>
        </Link>
      ))}
    </nav>
  );
}
