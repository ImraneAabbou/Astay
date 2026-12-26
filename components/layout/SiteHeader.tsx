"use client";

import Link from "next/link";
import { useI18n } from "@/i18n/client";
import { locales, type Locale } from "@/i18n";
import { MoonIcon, SunIcon, WalletIcon } from "@/components/icons";
import { Button } from "@/components/ui/Button";
import { useApp } from "./Providers";
import { WalletControls } from "./WalletControls";

export function SiteHeader() {
  const { t } = useI18n();
  const { locale, setLocale, theme, toggleTheme } = useApp();

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight text-teal-700 dark:text-teal-400">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-teal-600 text-white">A</span>
            {t("app.name")}
          </Link>
          <nav className="hidden items-center gap-4 text-sm sm:flex">
            <Link href="/" className="text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400">
              {t("nav.home")}
            </Link>
            <Link href="/proposals/mine" className="text-slate-700 hover:text-teal-700 dark:text-slate-300 dark:hover:text-teal-400">
              {t("nav.myProposals")}
            </Link>
          </nav>
        </div>
        <div className="flex items-center gap-2">
          <select
            aria-label="Language"
            value={locale}
            onChange={(e) => setLocale(e.target.value as Locale)}
            className="h-9 rounded-lg border border-slate-300 bg-white px-2 text-xs font-medium text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            {locales.map((l) => (
              <option key={l} value={l}>{l.toUpperCase()}</option>
            ))}
          </select>
          <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
            {theme === "dark" ? <SunIcon size={18} /> : <MoonIcon size={18} />}
          </Button>
          <WalletControls />
        </div>
      </div>
    </header>
  );
}
