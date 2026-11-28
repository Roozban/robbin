"use client";

import { useEffect, useRef, useState } from "react";

import { saveAnnotations } from "@/lib/documents";
import { useEditorStore } from "@/store/editor-store";

/** How long to wait after the last change before writing to the database. */
const DEBOUNCE_MS = 350;

/**
 * Keeps the database in step with the editor.
 *
 * There is no Save button on purpose: a tool with no server has nowhere to
 * lose work to except a closed tab, so every change is written a moment
 * after it happens, and again when the editor closes.
 */
export function useAnnotationAutosave(documentId: string | null): {
  isSaving: boolean;
} {
  const present = useEditorStore((s) => s.present);
  const dirty = useEditorStore((s) => s.dirty);
  const storeDocumentId = useEditorStore((s) => s.documentId);
  const markClean = useEditorStore((s) => s.markClean);

  const [isSaving, setSaving] = useState(false);

  // Only save once the store is actually holding THIS document, or a save
  // could write one document's annotations onto another while switching.
  const ready = documentId !== null && storeDocumentId === documentId;

  useEffect(() => {
    if (!ready || !dirty) return;

    const timer = setTimeout(async () => {
      setSaving(true);
      try {
        await saveAnnotations(documentId, present);
        markClean();
      } finally {
        setSaving(false);
      }
    }, DEBOUNCE_MS);

    return () => clearTimeout(timer);
  }, [ready, dirty, present, documentId, markClean]);

  // Write once more on the way out, so a change made in the last fraction of
  // a second before closing the file is not lost with the pending timer.
  const latest = useRef({ documentId, present, dirty, ready });
  useEffect(() => {
    latest.current = { documentId, present, dirty, ready };
  });

  useEffect(() => {
    function flush() {
      const state = latest.current;
      if (!state.ready || !state.dirty || !state.documentId) return;
      void saveAnnotations(state.documentId, state.present);
    }
    // pagehide covers closing the tab and navigating away; the unmount
    // cleanup covers moving to another page inside the app.
    window.addEventListener("pagehide", flush);
    return () => {
      window.removeEventListener("pagehide", flush);
      flush();
    };
  }, []);

  return { isSaving };
}
