import i18next from "i18next";
import { initReactI18next } from "react-i18next";
import en from "../translations/en.json";
import es from "../translations/es.json";
import ptBR from "../translations/pt-BR.json";

export const locales = { en: "English", es: "Español", "pt-BR": "Português (Brasil)" } as const;
type Locale = keyof typeof locales;
function isLocale(value: string | null): value is Locale {
  return value !== null && Object.hasOwn(locales, value);
}
function preferredLocale(): Locale {
  let saved: string | null = null;
  try { saved = localStorage.getItem("example.locale"); } catch { /* optional storage */ }
  if (isLocale(saved)) return saved;
  const language = navigator.language.split("-")[0];
  return language === "pt" ? "pt-BR" : language === "es" ? "es" : "en";
}

export const i18n = i18next.createInstance();
i18n.on("languageChanged", (language) => {
  document.documentElement.lang = language;
  try { localStorage.setItem("example.locale", language); } catch { /* optional storage */ }
});
export const ready = i18n.use(initReactI18next).init({
  lng: preferredLocale(),
  supportedLngs: Object.keys(locales),
  fallbackLng: "en",
  interpolation: { escapeValue: false },
  resources: { en: { translation: en }, es: { translation: es }, "pt-BR": { translation: ptBR } },
});
