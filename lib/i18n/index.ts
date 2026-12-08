import { getLocales, type Locale } from "expo-localization"
import i18n from "i18next"
import { initReactI18next } from "react-i18next"

import enNL from "../../locales/en-NL.json"
import nlNL from "../../locales/nl-NL.json"

export const SUPPORTED_LANGUAGES = ["en-NL", "nl-NL"] as const
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

export const FALLBACK_LANGUAGE: SupportedLanguage = "en-NL"

/**
 * Pick which of our supported languages to show, given the device's
 * preferred locales (ordered by user preference, e.g. [{ languageTag: "nl-BE",
 * languageCode: "nl", regionCode: "BE" }, { languageTag: "en-GB", ... }]).
 */
function resolveLanguage(deviceLocales: Locale[]): SupportedLanguage {
  const byLanguageCode: Record<string, SupportedLanguage> = {
    nl: "nl-NL",
    en: "en-NL",
  }
  // First preferred locale we have a translation for wins; region is ignored
  for (const locale of deviceLocales) {
    const match = locale.languageCode && byLanguageCode[locale.languageCode]
    if (match) return match
  }
  return FALLBACK_LANGUAGE
}

i18n["use"](initReactI18next).init({
  resources: {
    "en-NL": { translation: enNL },
    "nl-NL": { translation: nlNL },
  },
  lng: resolveLanguage(getLocales()),
  fallbackLng: FALLBACK_LANGUAGE,
  interpolation: { escapeValue: false }, // React already escapes
})

export default i18n
