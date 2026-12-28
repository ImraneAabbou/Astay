"use client";

import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import { i18next } from "@/i18n/client";
import { defaultLocale, type Locale } from "@/i18n";
import { WalletProvider } from "./WalletContext";

interface AppContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
}

import { createContext, useContext } from "react";
const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside Providers");
  return ctx;
}

function dirForLocale(locale: Locale): "ltr" | "rtl" {
  return locale === "ar" ? "rtl" : "ltr";
}

export function Providers({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(defaultLocale);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    const storedLocale = window.localStorage.getItem("astay:locale") as Locale | null;
    const initialLocale = storedLocale && (storedLocale === "en" || storedLocale === "ar") ? storedLocale : defaultLocale;
    setLocaleState(initialLocale);
    void i18next.changeLanguage(initialLocale);
    document.documentElement.lang = initialLocale;
    document.documentElement.dir = dirForLocale(initialLocale);

    const storedTheme = window.localStorage.getItem("astay:theme");
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = storedTheme === "dark" || storedTheme === "light" ? storedTheme : prefersDark ? "dark" : "light";
    setTheme(initial);
    document.documentElement.classList.toggle("dark", initial === "dark");
  }, []);

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    window.localStorage.setItem("astay:locale", next);
    document.documentElement.lang = next;
    document.documentElement.dir = dirForLocale(next);
    void i18next.changeLanguage(next);
  };

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    window.localStorage.setItem("astay:theme", next);
    document.documentElement.classList.toggle("dark", next === "dark");
  };

  return (
    <WalletProvider>
      <AppContext.Provider value={{ locale, setLocale, theme, toggleTheme }}>{children}</AppContext.Provider>
    </WalletProvider>
  );
}
