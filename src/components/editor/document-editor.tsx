"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { Check, Film, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import type Konva from "konva";

import { BackLink } from "@/components/editor/back-link";
import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { VideoWorkspace } from "@/components/editor/video-workspace";
import { useAnnotationAutosave } from "@/hooks/use-annotation-autosave";
import { db } from "@/lib/db";
import { loadAnnotations, loadImageElement } from "@/lib/documents";
import { annotationUnit } from "@/lib/geometry";
import { strings } from "@/lib/strings";
import { useEditorStore } from "@/store/editor-store";

/**
 * Loads one document out of the database and puts the right workspace in
 * front of it: the annotation editor for an image, the frame picker for a
 * video.
 */
export function DocumentEditor({ documentId }: { documentId: string }) {
  const doc = useLiveQuery(() => db.documents.get(documentId), [documentId]);
  // Tagged with the document it belongs to, so a slow decode of the file we
  // just navigated away from can never be shown over the new one.
  const [loaded, setLoaded] = useState<{
    documentId: string;
    element: HTMLImageElement;
  } | null>(null);
  const [, setStage] = useState<Konva.Stage | null>(null);

  const loadDocument = useEditorStore((s) => s.loadDocument);
  const setActiveStrokeWidth = useEditorStore((s) => s.setActiveStrokeWidth);
  const reset = useEditorStore((s) => s.reset);

  const { isSaving } = useAnnotationAutosave(
    doc?.type === "image" ? documentId : null,
  );

  // Decode the image and load its annotations whenever the open file changes.
  useEffect(() => {
    if (!doc || doc.type !== "image") return;

    let cancelled = false;
    void (async () => {
      const [element, annotations] = await Promise.all([
        loadImageElement(doc.blob),
        loadAnnotations(doc.id),
      ]);
      if (cancelled) return;
      setLoaded({ documentId: doc.id, element });
      loadDocument(doc.id, annotations);
      setActiveStrokeWidth(Math.round(3 * annotationUnit(doc.width, doc.height)));
    })();

    return () => {
      cancelled = true;
    };
  }, [doc, loadDocument, setActiveStrokeWidth]);

  // Leaving the editor empties the store, so the next document never opens
  // on top of the last one's shapes.
  useEffect(() => reset, [reset]);

  if (doc === undefined) {
    return <CenteredMessage title={strings.editor.loading} />;
  }
  if (doc === null) {
    return (
      <CenteredMessage
        title={strings.editor.notFound}
        detail={strings.editor.notFoundHint}
        showBack
      />
    );
  }

  if (doc.type === "video") {
    return <VideoWorkspace doc={doc} />;
  }

  if (loaded?.documentId !== doc.id) {
    return <CenteredMessage title={strings.editor.loading} />;
  }

  return (
    <EditorWorkspace
      image={loaded.element}
      imageWidth={doc.width}
      imageHeight={doc.height}
      onStageReady={setStage}
      header={
        <>
          <BackLink />
          <span className="truncate text-sm font-semibold">{doc.name}</span>
          <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
            {doc.width} &times; {doc.height}
          </span>
          {doc.sourceVideoId && (
            <Link
              href={`/editor/${doc.sourceVideoId}`}
              className="text-muted-foreground hover:text-foreground flex shrink-0 items-center gap-1 text-xs"
            >
              <Film className="size-3.5" />
              {strings.video.goToSourceVideo}
            </Link>
          )}
          <SaveIndicator isSaving={isSaving} />
        </>
      }
    />
  );
}

function SaveIndicator({ isSaving }: { isSaving: boolean }) {
  return (
    <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs">
      {isSaving ? (
        <>
          <Loader2 className="size-3 animate-spin" />
          {strings.editor.saving}
        </>
      ) : (
        <>
          <Check className="size-3" />
          {strings.editor.saved}
        </>
      )}
    </span>
  );
}

function CenteredMessage({
  title,
  detail,
  showBack,
}: {
  title: string;
  detail?: string;
  showBack?: boolean;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      <p className="text-sm font-medium">{title}</p>
      {detail && <p className="text-muted-foreground text-xs">{detail}</p>}
      {showBack && (
        <Link href="/" className="text-primary mt-2 text-sm hover:underline">
          {strings.editor.back}
        </Link>
      )}
    </div>
  );
}
