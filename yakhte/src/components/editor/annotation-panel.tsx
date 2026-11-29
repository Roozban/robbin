"use client";

import { Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/textarea";
import { ANNOTATION_PALETTE } from "@/lib/colors";
import { annotationUnit } from "@/lib/geometry";
import { useStrings } from "@/lib/i18n";
import { REVIEW_CLASSES } from "@/lib/review-model";
import type { Annotation, TextGeometry } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useEditorStore, useHistoryGroup } from "@/store/editor-store";

/**
 * The right-hand panel: every annotation in the document, and the controls
 * for whichever one is selected.
 */
export function AnnotationPanel({
  imageWidth,
  imageHeight,
}: {
  imageWidth: number;
  imageHeight: number;
}) {
  const t = useStrings();
  const annotations = useEditorStore((s) => s.present);
  const selectedId = useEditorStore((s) => s.selectedId);
  const select = useEditorStore((s) => s.select);
  const deleteAnnotation = useEditorStore((s) => s.deleteAnnotation);

  const selected = annotations.find((a) => a.id === selectedId) ?? null;

  return (
    <aside className="border-border bg-card flex max-h-[42vh] w-full shrink-0 flex-col border-t md:max-h-none md:w-80 md:border-t-0 md:border-l">
      <header className="flex items-baseline justify-between border-b border-border px-4 py-3">
        <h2 className="text-sm font-semibold">{t.editor.annotations}</h2>
        <span className="text-muted-foreground text-xs tabular-nums">
          {annotations.length}
        </span>
      </header>

      <ScrollArea className="min-h-0 flex-1">
        {annotations.length === 0 ? (
          <div className="px-4 py-10 text-center">
            <p className="text-sm font-medium">
              {t.editor.noAnnotations}
            </p>
            <p className="text-muted-foreground mt-1 text-xs">
              {t.editor.noAnnotationsHint}
            </p>
          </div>
        ) : (
          <ul className="divide-border/70 divide-y">
            {annotations.map((annotation) => (
              <AnnotationRow
                key={annotation.id}
                annotation={annotation}
                isSelected={annotation.id === selectedId}
                onSelect={() => select(annotation.id)}
                onDelete={() => deleteAnnotation(annotation.id)}
              />
            ))}
          </ul>
        )}
      </ScrollArea>

      <StyleControls
        selected={selected}
        imageWidth={imageWidth}
        imageHeight={imageHeight}
      />
    </aside>
  );
}

function AnnotationRow({
  annotation,
  isSelected,
  onSelect,
  onDelete,
}: {
  annotation: Annotation;
  isSelected: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  const t = useStrings();
  const title =
    annotation.shape === "text"
      ? (annotation.text ?? t.shapes.text)
      : t.shapes[annotation.shape];

  return (
    <li>
      <div
        role="button"
        tabIndex={0}
        onClick={onSelect}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") onSelect();
        }}
        className={cn(
          "group flex w-full cursor-pointer items-center gap-3 px-4 py-2.5 text-left transition",
          isSelected ? "bg-accent" : "hover:bg-muted/60",
        )}
      >
        {/* Colour and number together: the number is what still works in
            greyscale print and for a colour-blind reader. */}
        <span
          className="flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-bold text-white"
          style={{ backgroundColor: annotation.color }}
        >
          {annotation.number}
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{title}</span>
          {annotation.note && (
            <span className="text-muted-foreground block truncate text-xs">
              {annotation.note}
            </span>
          )}
        </span>

        <button
          type="button"
          aria-label={t.editor.deleteAnnotation}
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 flex size-7 shrink-0 items-center justify-center rounded-md opacity-0 transition group-hover:opacity-100 focus:opacity-100"
        >
          <Trash2 className="size-3.5" />
        </button>
      </div>
    </li>
  );
}

/**
 * Colour, stroke width and note.
 *
 * With something selected, the controls change that annotation. With nothing
 * selected, they set what the next shape you draw will look like.
 */
function StyleControls({
  selected,
  imageWidth,
  imageHeight,
}: {
  selected: Annotation | null;
  imageWidth: number;
  imageHeight: number;
}) {
  const t = useStrings();
  const nextColorValue = useEditorStore((s) => s.nextColor);
  const activeStrokeWidth = useEditorStore((s) => s.activeStrokeWidth);
  const setActiveColor = useEditorStore((s) => s.setActiveColor);
  const setActiveStrokeWidth = useEditorStore((s) => s.setActiveStrokeWidth);
  const updateAnnotation = useEditorStore((s) => s.updateAnnotation);
  const patchAnnotationLive = useEditorStore((s) => s.patchAnnotationLive);
  const deleteAnnotation = useEditorStore((s) => s.deleteAnnotation);

  // Sliding and typing are continuous, so they share one undo step each.
  const history = useHistoryGroup();

  const unit = annotationUnit(imageWidth, imageHeight);
  // Stroke widths are stored in image pixels, so the slider's range has to
  // follow the size of the image. See annotationUnit().
  const maxStroke = Math.max(4, Math.round(12 * unit));

  // With nothing selected these controls describe the NEXT shape, so show
  // the colour it would actually get.
  const color = selected?.color ?? nextColorValue();
  const strokeWidth = selected?.strokeWidth ?? activeStrokeWidth;

  function applyColor(next: string) {
    if (selected) updateAnnotation(selected.id, { color: next });
    else setActiveColor(next);
  }

  function applyStroke(next: number) {
    if (!selected) {
      setActiveStrokeWidth(next);
      return;
    }
    history.touch();
    patchAnnotationLive(selected.id, { strokeWidth: next });
  }

  return (
    <div className="border-border space-y-4 border-t px-4 py-4">
      <p className="text-muted-foreground text-xs">
        {selected
          ? `${t.shapes[selected.shape]} #${selected.number}`
          : t.editor.selectToEdit}
      </p>

      <div className="space-y-2">
        <p className="text-xs font-medium">{t.editor.color}</p>
        <div className="flex flex-wrap gap-1.5">
          {ANNOTATION_PALETTE.map((entry) => (
            <button
              key={entry.name}
              type="button"
              aria-label={entry.name}
              onClick={() => applyColor(entry.hex)}
              style={{ backgroundColor: entry.hex }}
              className={cn(
                "size-6 rounded-full transition",
                color.toLowerCase() === entry.hex.toLowerCase()
                  ? "ring-foreground/60 ring-2 ring-offset-2"
                  : "hover:scale-110",
              )}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium">{t.editor.strokeWidth}</p>
          <span className="text-muted-foreground text-xs tabular-nums">
            {strokeWidth}px
          </span>
        </div>
        <Slider
          min={1}
          max={maxStroke}
          step={1}
          value={[Math.min(strokeWidth, maxStroke)]}
          onValueChange={([next]) => applyStroke(next)}
          onValueCommit={history.end}
        />
      </div>

      {selected && (
        <>
          {selected.shape === "text" && (
            <div className="space-y-2">
              <p className="text-xs font-medium">{t.shapes.text}</p>
              <Textarea
                rows={2}
                value={selected.text ?? ""}
                placeholder={t.editor.textPlaceholder}
                onChange={(event) => {
                  history.touch();
                  patchAnnotationLive(selected.id, { text: event.target.value });
                }}
                onBlur={history.end}
                className="text-sm"
              />
              <Slider
                min={Math.max(8, Math.round(6 * unit))}
                max={Math.round(64 * unit)}
                step={1}
                value={[(selected.geometry as TextGeometry).fontSize]}
                onValueChange={([next]) => {
                  history.touch();
                  patchAnnotationLive(selected.id, {
                    geometry: {
                      ...(selected.geometry as TextGeometry),
                      fontSize: next,
                    },
                  });
                }}
                onValueCommit={history.end}
              />
            </div>
          )}

          <div className="space-y-2">
            <p className="text-xs font-medium">{t.editor.label}</p>
            <select
              className="border-input bg-card h-8 w-full rounded-lg border px-2 text-sm"
              value={selected.label ?? ""}
              onChange={(event) => {
                history.touch();
                patchAnnotationLive(selected.id, { label: event.target.value || undefined });
                history.end();
              }}
            >
              <option value="">{t.editor.selectToEdit}</option>
              {REVIEW_CLASSES.map((item) => (
                <option key={item.id} value={item.id}>{item.en}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium">{t.editor.note}</p>
            <Textarea
              rows={2}
              value={selected.note ?? ""}
              placeholder={t.editor.notePlaceholder}
              onChange={(event) => {
                history.touch();
                patchAnnotationLive(selected.id, { note: event.target.value });
              }}
              onBlur={history.end}
              className="text-sm"
            />
          </div>

          <Button
            variant="outline"
            size="sm"
            className="text-destructive hover:text-destructive w-full"
            onClick={() => deleteAnnotation(selected.id)}
          >
            <Trash2 className="size-3.5" />
            {t.editor.deleteAnnotation}
          </Button>
        </>
      )}
    </div>
  );
}
