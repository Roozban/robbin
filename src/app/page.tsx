"use client";

/**
 * PHASE B HARNESS.
 *
 * Opens an image straight from disk and hands it to the real editor. Nothing
 * is saved yet - Phase C puts the file library and the database in front of
 * this, and this page becomes the library.
 */

import { useCallback, useEffect, useRef, useState } from "react";

import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { annotationUnit } from "@/lib/geometry";
import { strings } from "@/lib/strings";
import { useEditorStore } from "@/store/editor-store";

interface LoadedImage {
  element: HTMLImageElement;
  width: number;
  height: number;
  name: string;
}

export default function PhaseBHarnessPage() {
  const [loaded, setLoaded] = useState<LoadedImage | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const loadDocument = useEditorStore((s) => s.loadDocument);
  const setActiveStrokeWidth = useEditorStore((s) => s.setActiveStrokeWidth);

  const openFile = useCallback(
    (file: File) => {
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
      const url = URL.createObjectURL(file);
      objectUrlRef.current = url;

      const element = new window.Image();
      element.onload = () => {
        const width = element.naturalWidth;
        const height = element.naturalHeight;
        setLoaded({ element, width, height, name: file.name });
        loadDocument("phase-b", []);
        // Stroke widths are in image pixels, so the default has to scale with
        // the image: 3px is bold on a thumbnail and invisible on a 4000px scan.
        setActiveStrokeWidth(Math.round(3 * annotationUnit(width, height)));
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

  if (!loaded) {
    return (
      <main className="canvas-field flex h-dvh items-center justify-center">
        <label className="bg-card hover:border-primary/60 flex cursor-pointer flex-col items-center gap-3 rounded-xl border-2 border-dashed border-border px-12 py-10 text-center transition">
          <span className="text-sm font-medium">{strings.library.addFiles}</span>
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
      </main>
    );
  }

  return (
    <main className="flex h-dvh flex-col">
      <EditorWorkspace
        image={loaded.element}
        imageWidth={loaded.width}
        imageHeight={loaded.height}
        header={
          <>
            <span className="text-sm font-semibold">{loaded.name}</span>
            <span className="text-muted-foreground text-xs tabular-nums">
              {loaded.width} &times; {loaded.height}
            </span>
          </>
        }
      />
    </main>
  );
}
