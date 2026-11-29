"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useSyncExternalStore } from "react";

import { en, type Dictionary } from "./strings";
import { fa } from "./strings.fa";

export type Lang = "en" | "fa";

const DICTIONARIES: Record<Lang, Dictionary> = { en, fa };
const STORAGE_KEY = "raabin.lang";
const LANG_EVENT = "raabin-lang";

let memoryLang: Lang | null = null;

function readStored(): Lang | null {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "fa" || stored === "en") return stored;
  } catch {
    // Storage can be blocked.
  }
  return null;
}

function getSnapshot(): Lang {
  return memoryLang ?? readStored() ?? "en";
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
  toggle: () => void;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const lang = useSyncExternalStore(subscribe, getSnapshot, () => "en" as const);
  const setLang = useCallback((next: Lang) => {
    memoryLang = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // The in-memory choice still applies for this tab.
    }
    window.dispatchEvent(new Event(LANG_EVENT));
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
  }, [lang]);

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      dir: lang === "fa" ? "rtl" : "ltr",
      t: DICTIONARIES[lang],
      toggle: () => setLang(lang === "en" ? "fa" : "en"),
    }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useStrings(): Dictionary {
  const value = useContext(LanguageContext);
  if (!value) return en;
  return value.t;
}

export function useLanguage(): LanguageValue {
  const value = useContext(LanguageContext);
  if (!value) {
    return { lang: "en", dir: "ltr", t: en, toggle: () => {} };
  }
  return value;
}
