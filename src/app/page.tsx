"use client";

/**
 * PHASE A HARNESS.
 *
 * This page exists to prove the risky part works before anything is built on
 * top of it: Konva renders a big image, fit-to-view, wheel zoom, pan, draw a
 * circle, undo, redo. Nothing is saved anywhere yet.
 *
 * Phase C replaces this page with the real file library.
 */

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { annotationUnit } from "@/lib/geometry";
import { strings } from "@/lib/strings";
import { useEditorStore, type Tool } from "@/store/editor-store";

// Konva touches the DOM as soon as it loads, so the canvas must never be
// rendered on the server.
const AnnotationCanvas = dynamic(
  () =>
    import("@/components/editor/annotation-canvas").then(
      (m) => m.AnnotationCanvas,
    ),
  { ssr: false },
);

interface LoadedImage {
  element: HTMLImageElement;
  width: number;
  height: number;
  name: string;
}

export default function PhaseAHarnessPage() {
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const tool = useEditorStore((s) => s.tool);
  const setTool = useEditorStore((s) => s.setTool);
  const loadDocument = useEditorStore((s) => s.loadDocument);
  const setActiveStrokeWidth = useEditorStore((s) => s.setActiveStrokeWidth);
  const undo = useEditorStore((s) => s.undo);
  const redo = useEditorStore((s) => s.redo);
  const past = useEditorStore((s) => s.past);
  const future = useEditorStore((s) => s.future);
  const annotations = useEditorStore((s) => s.present);

  const openFile = useCallback(
    (file: File) => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;

      const element = new window.Image();
      element.onload = () => {
        setLoaded({
          element,
          width: element.naturalWidth,
          height: element.naturalHeight,
          name: file.name,
        });
        // Phase A has no database, so the document id is just a placeholder.
        loadDocument("phase-a", []);
        setActiveStrokeWidth(
          Math.round(3 * annotationUnit(element.naturalWidth, element.naturalHeight)),
        );
      };
      element.src = url;
    },
    [loadDocument, setActiveStrokeWidth],
  );

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  // Keyboard: undo / redo.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const meta = event.ctrlKey || event.metaKey;
      if (!meta || event.key.toLowerCase() !== "z") return;
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undo, redo]);

  const tools: { id: Tool; label: string }[] = [
    { id: "select", label: strings.tools.select },
    { id: "pan", label: strings.tools.pan },
    { id: "circle", label: strings.tools.circle },
  ];

  return (
    <main className="flex h-dvh flex-col">
      <header className="flex items-center gap-4 border-b border-border bg-card px-5 py-3">
        <span className="text-base font-semibold">{strings.app.name}</span>
        <span className="text-muted-foreground text-xs">Phase A harness</span>

        <div className="ml-auto flex items-center gap-2">
          {tools.map((entry) => (
            <Button
              key={entry.id}
              size="sm"
              variant={tool === entry.id ? "default" : "outline"}
              onClick={() => setTool(entry.id)}
              disabled={!loaded}
            >
              {entry.label}
            </Button>
          ))}
          <Button
            size="sm"
            variant="outline"
            onClick={undo}
            disabled={past.length === 0}
          >
            {strings.tools.undo}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={redo}
            disabled={future.length === 0}
          >
            {strings.tools.redo}
          </Button>
        </div>
      </header>

      <div className="canvas-field relative flex-1">
        {loaded ? (
          <AnnotationCanvas
            image={loaded.element}
            imageWidth={loaded.width}
            imageHeight={loaded.height}
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <label className="bg-card hover:border-primary/60 flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border px-12 py-10 text-center transition">
              <span className="text-sm font-medium">
                {strings.library.addFiles}
              </span>
              <span className="text-muted-foreground text-xs">
                {strings.library.addFilesHint}
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) openFile(file);
                }}
              />
            </label>
          </div>
        )}
      </div>

      <footer className="text-muted-foreground flex items-center gap-4 border-t border-border bg-card px-5 py-2 text-xs">
        {loaded && (
          <>
            <span>{loaded.name}</span>
            <span>
              {loaded.width} &times; {loaded.height}
            </span>
          </>
        )}
        <span className="ml-auto">
          {strings.library.annotationCount(annotations.length)}
        </span>
      </footer>
    </main>
  );
}

