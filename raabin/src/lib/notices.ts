"use client";

import { useSyncExternalStore } from "react";

const KEY = "raabin.notices";

export interface Notice {
  id: string;
  kind: "review" | "follow" | "message";
  text: { en: string; fa: string };
  read: boolean;
}

const SEED: Notice[] = [
  {
    id: "n-review",
    kind: "review",
    read: false,
    text: {
      en: "A reviewer submitted notes on your smear.",
      fa: "یک بازبین روی گسترش شما توضیح ثبت کرد.",
    },
  },
  {
    id: "n-follow",
    kind: "follow",
    read: false,
    text: {
      en: "Dr. Arash Mehregan followed you.",
      fa: "دکتر آرش مهرگان شما را دنبال کرد.",
    },
  },
  {
    id: "n-message",
    kind: "message",
    read: false,
    text: {
      en: "You have a new message.",
      fa: "یک پیام تازه دارید.",
    },
  },
];

let version = 0;
const listeners = new Set<() => void>();

function read(): Notice[] {
  if (typeof window === "undefined") return SEED;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return SEED;
    const parsed = JSON.parse(raw) as Notice[];
    return Array.isArray(parsed) ? parsed : SEED;
  } catch {
    return SEED;
  }
}

function write(notices: Notice[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(notices));
  } catch {
    // Still update this view.
  }
  version += 1;
  listeners.forEach((listener) => listener());
}

export function useNotices(): Notice[] {
  useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => version,
    () => 0,
  );
  return read();
}

export function markNoticesRead() {
  write(read().map((notice) => ({ ...notice, read: true })));
}
