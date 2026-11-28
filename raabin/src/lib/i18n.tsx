"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";

import { en, type Dictionary } from "./strings";
import { fa } from "./strings.fa";

export type Lang = "en" | "fa";

const DICTIONARIES: Record<Lang, Dictionary> = { en, fa };
const STORAGE_KEY = "raabin.lang";
const LANG_EVENT = "raabin-lang";

/**
 * In-memory choice used when storage is blocked, and as the value React
 * reads synchronously. `null` means "fall through to localStorage".
 */
let memoryLang: Lang | null = null;

function readStored(): Lang | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "fa" || stored === "en") return stored;
  } catch {
    // Private browsing, or storage blocked.
  }
  return null;
}

function getSnapshot(): Lang {
  return memoryLang ?? readStored() ?? "en";
}

function getServerSnapshot(): Lang {
  return "en";
}

function subscribe(onStoreChange: () => void) {
  const onStorage = () => {
    memoryLang = null;
    onStoreChange();
  };
  window.addEventListener(LANG_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(LANG_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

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
 * The first render is always English, on the server and during hydration,
 * so the static HTML matches. The stored choice is read once the client
 * store subscribes.
 */
export function LanguageProvider({ children }: { children: React.ReactNode }) {
  // Server and the hydration render are English. The stored choice is read
  // on the client afterwards, which is what a static export can do.
  const lang = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  // `dir` and `lang` belong on <html>, which React does not own here, so
  // they are set imperatively. Everything downstream reads the context.
  useEffect(() => {
    const root = document.documentElement;
    root.lang = lang;
    root.dir = lang === "fa" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    memoryLang = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Not fatal: the choice just will not survive a reload.
    }
    window.dispatchEvent(new Event(LANG_EVENT));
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
