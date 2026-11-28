"use client";

import dynamic from "next/dynamic";
import { useEffect, type ReactNode } from "react";
import type Konva from "konva";

import { AnnotationPanel } from "@/components/editor/annotation-panel";
import { ToolRail } from "@/components/editor/tool-rail";
import { TOOL_SHORTCUTS } from "@/lib/tools";
import { en } from "@/lib/strings";
import { useEditorStore } from "@/store/editor-store";

// Konva reaches for the DOM the moment it loads, so the canvas must never be
// rendered on the server.
const AnnotationCanvas = dynamic(
  () =>
    import("@/components/editor/annotation-canvas").then(
      (m) => m.AnnotationCanvas,
    ),
  {
    ssr: false,
    loading: () => (
      <div className="text-muted-foreground flex h-full items-center justify-center text-sm">
        {en.editor.loading}
      </div>
    ),
  },
);

interface EditorWorkspaceProps {
  image: HTMLImageElement;
  imageWidth: number;
  imageHeight: number;
  /** Left side of the header: a title, a back link. */
  header: ReactNode;
  /** Right side of the header: export and backup buttons. */
  headerActions?: ReactNode;
  onStageReady?: (stage: Konva.Stage | null) => void;
}

export function EditorWorkspace({
  image,
  imageWidth,
  imageHeight,
  header,
  headerActions,
  onStageReady,
}: EditorWorkspaceProps) {
  useEditorShortcuts();

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden">
      <header className="border-border bg-card flex min-w-0 flex-wrap items-center gap-2 border-b px-3 py-2.5 sm:px-5">
        {header}
        <div className="ms-auto flex min-w-0 items-center gap-2">{headerActions}</div>
      </header>

      <div className="flex min-h-0 min-w-0 flex-1 flex-col md:flex-row">
        <div className="canvas-field relative min-h-48 min-w-0 flex-1 overflow-hidden">
          <ToolRail />
          <AnnotationCanvas
            image={image}
            imageWidth={imageWidth}
            imageHeight={imageHeight}
            onStageReady={onStageReady}
          />
        </div>

        <AnnotationPanel imageWidth={imageWidth} imageHeight={imageHeight} />
      </div>
    </div>
  );
}

/**
 * Keyboard shortcuts for the whole editor.
 *
 * Deliberately not inside the canvas: undo has to work while the focus is in
 * the notes field on the right, too.
 */
function useEditorShortcuts() {
  const setTool = useEditorStore((s) => s.setTool);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isTyping =
        !!target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);

      if (event.ctrlKey || event.metaKey) {
        if (event.key.toLowerCase() !== "z") return;
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
        return;
      }

      // Single-key tool shortcuts must not fire while typing a note.
      if (isTyping || event.altKey) return;
      const tool = TOOL_SHORTCUTS[event.key.toLowerCase()];
      if (tool) {
        event.preventDefault();
        setTool(tool);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [setTool, undo, redo]);
}
