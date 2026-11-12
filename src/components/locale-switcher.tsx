"use client";

import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

const names: Record<string, string> = { fr: "Français", ar: "العربية", en: "English" };

export function LocaleSwitcher() {
  const t = useTranslations("common");
  const current = useLocale();
  const pathname = usePathname();
  return (
    <nav aria-label={t("language")} className="flex gap-2">
      {routing.locales.map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          lang={l}
          hrefLang={l}
          aria-current={l === current ? "true" : undefined}
          className={cn(
            "tap border-border inline-flex items-center justify-center rounded-lg border px-3 text-sm",
            l === current ? "bg-cold text-cold-foreground" : "bg-surface",
          )}
        >
          {names[l]}
        </Link>
      ))}
    </nav>
  );
}
