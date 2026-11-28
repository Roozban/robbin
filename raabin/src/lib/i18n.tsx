"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import { en, type Dictionary } from "./strings";
import { fa } from "./strings.fa";

export type Lang = "en" | "fa";

const DICTIONARIES: Record<Lang, Dictionary> = { en, fa };
const STORAGE_KEY = "raabin.lang";

interface LanguageValue {
  lang: Lang;
  dir: "ltr" | "rtl";
  t: Dictionary;
  setLang: (lang: Lang) => void;
  toggle: () => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

/**
 * Language lives in the client, not the URL.
 *
 * The site is a static export served from GitHub Pages: there is no server
 * to negotiate a locale and no middleware to rewrite a path. Duplicating
 * every route under /fa would double the exported pages and every link in
 * the app. One document, one dictionary swap, `dir` flipped on <html>.
 *
 * The first render is always English, on the server and on the client, so
 * hydration matches. The stored choice is applied in an effect straight
 * after mount.
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (stored === "fa" || stored === "en") setLangState(stored);
    } catch {
      // Private browsing, or storage blocked. English it is.
    }
  }, []);

  // `dir` and `lang` belong on <html>, which React does not own here, so
  // they are set imperatively. Everything downstream reads the context.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "fa" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not fatal: the choice just will not survive a reload.
    }
  }, []);

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      dir: lang === "fa" ? "rtl" : "ltr",
      t: DICTIONARIES[lang],
      setLang,
      toggle: () => setLang(lang === "fa" ? "en" : "fa"),
    }),
    [lang, setLang],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) {
    throw new Error("useLanguage must be used inside <LanguageProvider>.");
  }
  return value;
}

/** Shorthand for the common case: a component that only needs the strings. */
export function useStrings(): Dictionary {
  return useLanguage().t;
}

/**
 * Fixture text that exists in both languages.
 *
 * Dataset titles, researcher names, project descriptions: content, not
 * interface. It lives in `src/data/` rather than in the dictionaries, but
 * it still has to switch with the toggle.
 */
export interface Localized {
  en: string;
  fa: string;
}

export function pick(value: Localized, lang: Lang): string {
  return value[lang];
}

/** `useLocalized()(dataset.title)` reads better at the call site. */
export function useLocalized(): (value: Localized) => string {
  const { lang } = useLanguage();
  return useCallback((value: Localized) => value[lang], [lang]);
}
