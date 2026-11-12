"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

type Theme = "system" | "light" | "dark";
const order: Theme[] = ["system", "light", "dark"];

function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

export function ThemeToggle() {
  const t = useTranslations("common");
  const [theme, setTheme] = useState<Theme>("system");

  useEffect(() => {
    try {
      const saved = localStorage.getItem("theme") as Theme | null;
      // eslint-disable-next-line react-hooks/set-state-in-effect -- read persisted preference once after mount
      if (saved && order.includes(saved)) setTheme(saved);
    } catch {
      /* storage unavailable: keep system */
    }
  }, []);

  const next = () => {
    const n = order[(order.indexOf(theme) + 1) % order.length];
    setTheme(n);
    apply(n);
    try {
      localStorage.setItem("theme", n);
    } catch {
      /* ignore */
    }
  };

  const label = { system: t("themeSystem"), light: t("themeLight"), dark: t("themeDark") }[theme];
  return (
    <Button variant="outline" onClick={next} aria-label={`${t("theme")}: ${label}`}>
      {t("theme")}: {label}
    </Button>
  );
}
