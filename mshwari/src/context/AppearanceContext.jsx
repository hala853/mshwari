import { createContext, useContext, useEffect, useMemo, useState } from "react";

const AppearanceContext = createContext(null);
const LANGUAGE_KEY = "mishwari_language";

function getInitialLanguage() {
  try {
    const saved = sessionStorage.getItem(LANGUAGE_KEY);
    if (saved === "ar" || saved === "en") return saved;
  } catch {}
  const browserLanguage = navigator.language || navigator.languages?.[0] || "ar";
  return browserLanguage.toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function AppearanceProvider({ children }) {
  const [language, setLanguage] = useState(getInitialLanguage);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = language;
    root.dir = language === "ar" ? "rtl" : "ltr";
    try { sessionStorage.setItem(LANGUAGE_KEY, language); } catch {}
  }, [language]);

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = "light";
    root.style.colorScheme = "light";
  }, []);

  const value = useMemo(() => ({
    language, setLanguage,
    isArabic: language === "ar",
  }), [language]);

  return <AppearanceContext.Provider value={value}>{children}</AppearanceContext.Provider>;
}

export function useAppearance() {
  const context = useContext(AppearanceContext);
  if (!context) throw new Error("useAppearance must be used inside AppearanceProvider");
  return context;
}
