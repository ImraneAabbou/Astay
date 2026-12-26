"use client";

import i18next from "i18next";
import { initReactI18next, useTranslation } from "react-i18next";
import { defaultLocale, messages, type Locale } from "./index";

const resources = {
  en: { translation: messages.en },
  ar: { translation: messages.ar },
};

if (!i18next.isInitialized) {
  i18next.use(initReactI18next).init({
    resources,
    lng: defaultLocale,
    fallbackLng: defaultLocale,
    interpolation: { escapeValue: false },
  });
}

export function setLocale(locale: Locale) {
  return i18next.changeLanguage(locale);
}

export function useI18n() {
  return useTranslation();
}

export { i18next };
