"use client";

import { useI18n } from "@/i18n/client";
import { Badge } from "@/components/ui/Badge";

export function SiteFooter() {
  const { t } = useI18n();
  return (
    <footer className="border-t border-slate-200 py-6 dark:border-slate-800">
      <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3 px-4 text-xs text-slate-500 dark:text-slate-400">
        <span>{t("app.tagline")}</span>
        <Badge tone="amber">Open gate (dev)</Badge>
      </div>
    </footer>
  );
}
