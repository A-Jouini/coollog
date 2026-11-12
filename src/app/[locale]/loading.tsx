"use client";

import { useTranslations } from "next-intl";

// Client component: reads messages from the provider in the layout, which receives the locale explicitly.
export default function Loading() {
  const t = useTranslations("common");
  return (
    <p role="status" className="text-muted p-6">
      {t("loading")}
    </p>
  );
}
