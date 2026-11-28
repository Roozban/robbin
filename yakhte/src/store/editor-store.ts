"use client";

import { useRef } from "react";
import { create } from "zustand";

import { colorForNewAnnotation, DEFAULT_ANNOTATION_COLOR } from "@/lib/colors";
import type { Tool } from "@/lib/tools";
import type { Annotation } from "@/lib/types";

/**
 * THE one place editor state lives.
 *
 * Undo/redo is a SNAPSHOT stack, not a command stack:
 *
 *   past:    Annotation[][]   older whole-list snapshots, oldest first
 *   present: Annotation[]     what you see now
 *   future:  Annotation[][]   snapshots undone, newest first
 *
 * On a change: push `present` onto `past`, set the new `present`, clear
 * `future`. Undo: move `present` onto the front of `future`, pop the last
 * snapshot off `past` into `present`. Redo is the mirror image.
 *
 * Why snapshots instead of undoable commands: a document holds well under a
 * few hundred shapes, each a small plain object, so copying the whole list is
 * a few microseconds and a few kilobytes. In exchange this is about fifteen
 * lines instead of two hundred, and it has none of the edge cases that come
 * with inverting a "resize" or a "recolour" command.
 */

/** Hard cap on history depth, so a long session cannot grow without bound. */
const HISTORY_LIMIT = 50;

interface EditorState {
  /** Which document the present annotations belong to. */
  documentId: string | null;

  past: Annotation[][];
  present: Annotation[];
  future: Annotation[][];

  /**
   * Next display number to hand out. Deliberately NOT part of the undo
   * stack: numbers must never be reused, even after an undo, or two different
   * annotations could end up both called "#3".
   */
  nextNumber: number;

  tool: Tool;
  activeColor: string;
  /**
   * True once the user has chosen a colour by hand. Until then new shapes
   * walk the palette, so consecutive annotations are easy to tell apart.
   */
  colorPinned: boolean;
  activeStrokeWidth: number;
  selectedId: string | null;

  /** True when the present has not been written to the database yet. */
  dirty: boolean;

  // --- lifecycle -------------------------------------------------------
  /** Load a document's annotations and reset history. */
  loadDocument: (documentId: string, annotations: Annotation[]) => void;
  reset: () => void;
  markClean: () => void;

  // --- tools -----------------------------------------------------------
  /** The colour the next annotation will get, pinned or walked. */
  nextColor: () => string;
  setTool: (tool: Tool) => void;
  setActiveColor: (color: string) => void;
  setActiveStrokeWidth: (width: number) => void;
  select: (id: string | null) => void;

  // --- annotations -----------------------------------------------------
  addAnnotation: (
    input: Pick<Annotation, "shape" | "geometry"> &
      Partial<Pick<Annotation, "color" | "strokeWidth" | "text" | "note">>,
  ) => Annotation | null;
  updateAnnotation: (id: string, patch: Partial<Annotation>) => void;
  deleteAnnotation: (id: string) => void;

  /**
   * For continuous edits (dragging a shape, sliding a stroke width, typing
   * a note): take ONE snapshot with beginHistoryStep() when the interaction
   * starts, then call patchAnnotationLive() on every change. Without this,
   * one drag would leave sixty entries on the undo stack.
   */
  beginHistoryStep: () => void;
  patchAnnotationLive: (id: string, patch: Partial<Annotation>) => void;

  // --- history ---------------------------------------------------------
  undo: () => void;
  redo: () => void;
  canUndo: () => boolean;
  canRedo: () => boolean;
}

function newId(): string {
  // crypto.randomUUID is in every browser we target; the fallback keeps the
  // app working in an insecure context (plain http on a LAN address).
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export const useEditorStore = create<EditorState>((set, get) => ({
  documentId: null,
  past: [],
  present: [],
  future: [],
  nextNumber: 1,

  tool: "select",
  activeColor: DEFAULT_ANNOTATION_COLOR,
  colorPinned: false,
  activeStrokeWidth: 3,
  selectedId: null,
  dirty: false,

  loadDocument: (documentId, annotations) =>
    set({
      documentId,
      past: [],
      present: annotations,
      future: [],
      // Carry on from the highest number ever used in this document.
      nextNumber:
        annotations.reduce((max, a) => Math.max(max, a.number), 0) + 1,
      selectedId: null,
      dirty: false,
      colorPinned: false,
    }),

  reset: () =>
    set({
      documentId: null,
      past: [],
      present: [],
      future: [],
      nextNumber: 1,
      selectedId: null,
      dirty: false,
      tool: "select",
    }),

  markClean: () => set({ dirty: false }),

  nextColor: () => {
    const state = get();
    // Walk the palette by display number, not by how many shapes exist:
    // deleting one should not make the next shape reuse its colour.
    return state.colorPinned
      ? state.activeColor
      : colorForNewAnnotation(state.nextNumber - 1);
  },

  setTool: (tool) =>
    set((state) => ({
      tool,
      // Leaving the select tool drops the selection, so the transform handles
      // do not linger while you draw.
      selectedId: tool === "select" ? state.selectedId : null,
    })),
  setActiveColor: (activeColor) => set({ activeColor, colorPinned: true }),
  setActiveStrokeWidth: (activeStrokeWidth) => set({ activeStrokeWidth }),
  select: (selectedId) => set({ selectedId }),

  addAnnotation: (input) => {
    const state = get();
    if (!state.documentId) return null;

    const annotation: Annotation = {
      id: newId(),
      documentId: state.documentId,
      number: state.nextNumber,
      shape: input.shape,
      geometry: input.geometry,
      color: input.color ?? get().nextColor(),
      strokeWidth: input.strokeWidth ?? state.activeStrokeWidth,
      text: input.text,
      note: input.note,
      createdAt: Date.now(),
    };

    set({
      past: pushHistory(state.past, state.present),
      present: [...state.present, annotation],
      future: [],
      nextNumber: state.nextNumber + 1,
      selectedId: annotation.id,
      dirty: true,
    });
    return annotation;
  },

  updateAnnotation: (id, patch) =>
    set((state) => ({
      past: pushHistory(state.past, state.present),
      present: state.present.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      future: [],
      dirty: true,
    })),

  deleteAnnotation: (id) =>
    set((state) => ({
      past: pushHistory(state.past, state.present),
      // Note: the other annotations keep their numbers. Deleting #2 leaves
      // #1 and #3 alone, on purpose.
      present: state.present.filter((a) => a.id !== id),
      future: [],
      selectedId: state.selectedId === id ? null : state.selectedId,
      dirty: true,
    })),

  beginHistoryStep: () =>
    set((state) => ({
      past: pushHistory(state.past, state.present),
      future: [],
    })),

  patchAnnotationLive: (id, patch) =>
    set((state) => ({
      present: state.present.map((a) => (a.id === id ? { ...a, ...patch } : a)),
      dirty: true,
    })),

  undo: () =>
    set((state) => {
      if (state.past.length === 0) return state;
      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        // A shape that was undone away must not stay selected.
        selectedId: previous.some((a) => a.id === state.selectedId)
          ? state.selectedId
          : null,
        dirty: true,
      };
    }),

  redo: () =>
    set((state) => {
      if (state.future.length === 0) return state;
      const next = state.future[0];
      return {
        past: [...state.past, state.present],
        present: next,
        future: state.future.slice(1),
        selectedId: next.some((a) => a.id === state.selectedId)
          ? state.selectedId
          : null,
        dirty: true,
      };
    }),

  canUndo: () => get().past.length > 0,
  canRedo: () => get().future.length > 0,
}));

/** Append a snapshot, dropping the oldest once we are over the cap. */
function pushHistory(
  past: Annotation[][],
  present: Annotation[],
): Annotation[][] {
  const next = [...past, present];
  return next.length > HISTORY_LIMIT ? next.slice(next.length - HISTORY_LIMIT) : next;
}


/**
 * Groups a continuous interaction into a single undo step.
 *
 * Call touch() on every change - the first one takes a snapshot, the rest do
 * not - and end() when the interaction finishes (mouse up, blur).
 */
export function useHistoryGroup() {
  const beginHistoryStep = useEditorStore((s) => s.beginHistoryStep);
  const started = useRef(false);

  return {
    touch() {
      if (started.current) return;
      started.current = true;
      beginHistoryStep();
    },
    end() {
      started.current = false;
    },
  };
}
