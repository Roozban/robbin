"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { Check, Film, Loader2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type Konva from "konva";

import { BackLink } from "@/components/editor/back-link";
import { EditorWorkspace } from "@/components/editor/editor-workspace";
import { ExportMenu } from "@/components/editor/export-menu";
import { RequestReviewButton } from "@/components/review/request-button";
import { VideoWorkspace } from "@/components/editor/video-workspace";
import { useAnnotationAutosave } from "@/hooks/use-annotation-autosave";
import { db } from "@/lib/db";
import { loadAnnotations, loadImageElement } from "@/lib/documents";
import { annotationUnit } from "@/lib/geometry";
import { editorPath } from "@/lib/routes";
import { useStrings } from "@/lib/i18n";
import { useEditorStore } from "@/store/editor-store";

/**
 * Loads one document out of the database and puts the right workspace in
 * front of it: the annotation editor for an image, the frame picker for a
 * video.
 */
export function DocumentEditor({ documentId }: { documentId: string }) {
  const t = useStrings();
  const doc = useLiveQuery(() => db.documents.get(documentId), [documentId]);
  // Tagged with the document it belongs to, so a slow decode of the file we
  // just navigated away from can never be shown over the new one.
  const [loaded, setLoaded] = useState<{
    documentId: string;
    element: HTMLImageElement;
  } | null>(null);
  // The stage is a mutable Konva object, so it lives in a ref; the flag
  // beside it is only there to re-render once it exists.
  const stageRef = useRef<Konva.Stage | null>(null);
  const [, setStageReady] = useState(false);
  const handleStageReady = useCallback((stage: Konva.Stage | null) => {
    stageRef.current = stage;
    setStageReady(stage !== null);
  }, []);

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
    return <CenteredMessage title={t.editor.loading} />;
  }
  if (doc === null) {
    return (
      <CenteredMessage
        title={t.editor.notFound}
        detail={t.editor.notFoundHint}
        showBack
      />
    );
  }

  if (doc.type === "video") {
    return <VideoWorkspace doc={doc} />;
  }

  if (loaded?.documentId !== doc.id) {
    return <CenteredMessage title={t.editor.loading} />;
  }

  return (
    <EditorWorkspace
      image={loaded.element}
      imageWidth={doc.width}
      imageHeight={doc.height}
      onStageReady={handleStageReady}
      header={
        <>
          <BackLink />
          <span className="truncate text-sm font-semibold">{doc.name}</span>
          <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
            {doc.width} &times; {doc.height}
          </span>
          {doc.sourceVideoId && (
            <Link
              href={editorPath(doc.sourceVideoId)}
              className="text-muted-foreground hover:text-foreground flex shrink-0 items-center gap-1 text-xs"
            >
              <Film className="size-3.5" />
              {t.video.goToSourceVideo}
            </Link>
          )}
          <SaveIndicator isSaving={isSaving} />
        </>
      }
      headerActions={
        <>
          <RequestReviewButton documentId={doc.id} />
          <ExportMenu doc={doc} stageRef={stageRef} />
        </>
      }
    />
  );
}

function SaveIndicator({ isSaving }: { isSaving: boolean }) {
  const t = useStrings();
  return (
    <span className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs">
      {isSaving ? (
        <>
          <Loader2 className="size-3 animate-spin" />
          {t.editor.saving}
        </>
      ) : (
        <>
          <Check className="size-3" />
          {t.editor.saved}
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
  const t = useStrings();
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 text-center">
      <p className="text-sm font-medium">{title}</p>
      {detail && <p className="text-muted-foreground text-xs">{detail}</p>}
      {showBack && (
        <Link href="/" className="text-primary mt-2 text-sm hover:underline">
          {t.editor.back}
        </Link>
      )}
    </div>
  );
}
