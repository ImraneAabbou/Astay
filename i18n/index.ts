import en, { type EnMessages } from "./en";
import ar from "./ar";

export const locales = ["en", "ar"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

export const messages: Record<Locale, EnMessages> = { en, ar };

export type MessageKey = keyof EnMessages;
export type { EnMessages };
export { en, ar };
