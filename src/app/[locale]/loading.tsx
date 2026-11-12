import { useTranslations } from "next-intl";

export default function Loading() {
  const t = useTranslations("common");
  return (
    <p role="status" className="text-muted p-6">
      {t("loading")}
    </p>
  );
}
