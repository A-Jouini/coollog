"use client";

import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations();
  return (
    <main role="alert" className="mx-auto max-w-2xl p-6">
      <h1 className="text-xl font-semibold">{t("errors.title")}</h1>
      <p className="text-muted mt-2">{t("errors.body")}</p>
      <Button className="mt-4" onClick={reset}>
        {t("common.retry")}
      </Button>
    </main>
  );
}
