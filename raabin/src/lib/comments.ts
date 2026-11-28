"use client";

import { useSyncExternalStore } from "react";

export interface CommentItem {
  id: string;
  text: string;
}

const listeners = new Set<() => void>();
let version = 0;

function key(datasetId: string) {
  return `raabin.comments.${datasetId}`;
}

export function readComments(datasetId: string): CommentItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key(datasetId));
    const parsed = raw ? (JSON.parse(raw) as CommentItem[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function addComment(datasetId: string, text: string) {
  const next = [...readComments(datasetId), { id: `c-${Date.now().toString(36)}`, text }];
  try {
    window.localStorage.setItem(key(datasetId), JSON.stringify(next));
  } catch {
    // The list still updates for this view via the version below only if write worked.
  }
  version += 1;
  listeners.forEach((listener) => listener());
}

export function useComments(datasetId: string): CommentItem[] {
  useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    () => version,
    () => 0,
  );
  return readComments(datasetId);
}
