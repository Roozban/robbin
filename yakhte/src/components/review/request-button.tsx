"use client";

import { useState, useSyncExternalStore } from "react";

import { RequestReviewDialog } from "@/components/review/request-dialog";
import { Button } from "@/components/ui/button";
import { useReviewLang } from "@/lib/review-i18n";
import { readReviews, reviewVersion, subscribeReviews, REVIEW_CLASSES, type ReviewShape } from "@/lib/review-model";
import { useEditorStore } from "@/store/editor-store";

export function RequestReviewButton({ documentId }: { documentId: string }) {
  const { t } = useReviewLang();
  const [open, setOpen] = useState(false);
  useSyncExternalStore(subscribeReviews, reviewVersion, () => 0);
  const annotations = useEditorStore((state) => state.present);
  const existing = readReviews().requests.find((item) => item.documentId === documentId);
  const classIds = new Set(REVIEW_CLASSES.map((item) => item.id));
  const excluded = annotations.filter((annotation) => annotation.shape !== "circle" && annotation.shape !== "rect").length;
  const shapes: ReviewShape[] = existing?.annotations?.length
    ? existing.annotations
    : annotations.flatMap((annotation): ReviewShape[] => {
        const labelId = annotation.label && classIds.has(annotation.label)
          ? annotation.label
          : annotation.note && classIds.has(annotation.note)
            ? annotation.note
            : "neutrophil";
        if (annotation.shape === "circle" && "r" in annotation.geometry) {
          return [{
            id: annotation.id,
            number: annotation.number,
            labelId,
            kind: "circle" as const,
            circle: annotation.geometry,
          }];
        }
        if (annotation.shape === "rect" && "width" in annotation.geometry) {
          return [{
            id: annotation.id,
            number: annotation.number,
            labelId: annotation.label && classIds.has(annotation.label) ? annotation.label : "blast",
            kind: "rect" as const,
            rect: annotation.geometry,
          }];
        }
        return [];
      });

  return (
    <>
      <Button type="button" variant="outline" size="sm" onClick={() => setOpen(true)}>
        {t.request}
      </Button>
      <RequestReviewDialog
        open={open}
        onOpenChange={setOpen}
        documentId={documentId}
        shapes={shapes}
        existing={existing}
        excluded={excluded}
      />
    </>
  );
}
