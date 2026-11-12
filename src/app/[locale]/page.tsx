import { useLocale, useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { use } from "react";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { ThemeToggle } from "@/components/theme-toggle";
import { formatDt } from "@/lib/format";

export default function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: routeLocale } = use(params);
  setRequestLocale(routeLocale);
  const t = useTranslations();
  const locale = useLocale();
  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col gap-6 px-4 py-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-cold text-2xl font-semibold">{t("common.appName")}</h1>
        <ThemeToggle />
      </header>
      <LocaleSwitcher />
      <section className="border-border bg-surface rounded-xl border p-5">
        <p className="text-lg">{t("home.tagline")}</p>
        <p className="text-muted mt-2 text-sm">{t("home.status")}</p>
      </section>
      <section className="border-border bg-surface rounded-xl border p-5">
        <p className="text-muted text-sm">{t("home.exampleLabel")}</p>
        <p
          className="bg-price-bg text-price mt-1 inline-block rounded-md px-2 py-1 font-semibold"
          data-testid="example-price"
        >
          {t("home.examplePrice")}: {formatDt(65, locale)}
        </p>
      </section>
    </main>
  );
}
