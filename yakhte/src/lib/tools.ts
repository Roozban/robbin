import type { ShapeKind } from "./types";
import { strings } from "./strings";

/** Everything the user can be doing with the pointer on the canvas. */
export type Tool = "select" | "pan" | ShapeKind;

export interface ToolEntry {
  id: Tool;
  label: string;
  /** Single-key shortcut. */
  shortcut: string;
}

/**
 * The tool list lives here rather than in the tool rail component, so that
 * the keyboard shortcuts can be imported without importing a React component.
 */
export const TOOLS: ToolEntry[] = [
  { id: "select", label: strings.tools.select, shortcut: "V" },
  { id: "pan", label: strings.tools.pan, shortcut: "H" },
  { id: "circle", label: strings.tools.circle, shortcut: "C" },
  { id: "rect", label: strings.tools.rect, shortcut: "R" },
  { id: "arrow", label: strings.tools.arrow, shortcut: "A" },
  { id: "freehand", label: strings.tools.freehand, shortcut: "P" },
  { id: "text", label: strings.tools.text, shortcut: "T" },
];

export const TOOL_SHORTCUTS: Record<string, Tool> = Object.fromEntries(
  TOOLS.map((entry) => [entry.shortcut.toLowerCase(), entry.id]),
);
