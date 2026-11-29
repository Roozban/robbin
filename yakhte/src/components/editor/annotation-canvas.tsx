"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Image as KonvaImage, Layer, Rect, Stage } from "react-konva";
import type Konva from "konva";

import { AnnotationShape } from "@/components/editor/annotation-shape";
import { DraftShape, type Draft } from "@/components/editor/draft-shape";
import { SelectionHandles } from "@/components/editor/selection-handles";
import {
  annotationUnit,
  clampScale,
  computeFitTransform,
  distance,
  normalizeBox,
  imageToScreen,
  toImageSpace,
  translateGeometry,
  zoomAroundPoint,
  type Point,
  type ViewTransform,
} from "@/lib/geometry";
import { useStrings } from "@/lib/i18n";
import type { Geometry, TextGeometry } from "@/lib/types";
import { useEditorStore } from "@/store/editor-store";

interface AnnotationCanvasProps {
  /** The decoded image. Konva draws this straight onto the canvas. */
  image: HTMLImageElement;
  imageWidth: number;
  imageHeight: number;
  /** Handed the Konva stage so the export code can call stage.toDataURL(). */
  onStageReady?: (stage: Konva.Stage | null) => void;
  /** Reports the current view so the chrome around the canvas can use it. */
  onViewChange?: (view: ViewTransform) => void;
}

/** How much one wheel notch zooms. */
const WHEEL_ZOOM_STEP = 1.12;
/** A drag shorter than this many image pixels counts as a click, not a shape. */
const MIN_DRAG_DISTANCE = 2;

export function AnnotationCanvas({
  image,
  imageWidth,
  imageHeight,
  onStageReady,
  onViewChange,
}: AnnotationCanvasProps) {
  const t = useStrings();
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<ViewTransform>({ scale: 1, x: 0, y: 0 });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);
  const textInputRef = useRef<HTMLInputElement>(null);

  /** The little HTML input that appears when you place or edit a text label. */
  const [textEditor, setTextEditor] = useState<{
    at: Point;
    value: string;
    /** Set when editing an existing annotation rather than making a new one. */
    annotationId?: string;
  } | null>(null);

  const tool = useEditorStore((s) => s.tool);
  const annotations = useEditorStore((s) => s.present);
  const selectedId = useEditorStore((s) => s.selectedId);
  const nextColor = useEditorStore((s) => s.nextColor);
  const activeStrokeWidth = useEditorStore((s) => s.activeStrokeWidth);
  const select = useEditorStore((s) => s.select);
  const setTool = useEditorStore((s) => s.setTool);
  const addAnnotation = useEditorStore((s) => s.addAnnotation);
  const updateAnnotation = useEditorStore((s) => s.updateAnnotation);
  const deleteAnnotation = useEditorStore((s) => s.deleteAnnotation);
  const beginHistoryStep = useEditorStore((s) => s.beginHistoryStep);
  const patchAnnotationLive = useEditorStore((s) => s.patchAnnotationLive);

  const isDrawingTool = tool !== "select" && tool !== "pan";
  const panMode = tool === "pan" || spaceHeld;
  const unit = annotationUnit(imageWidth, imageHeight);

  /* --- viewport size ------------------------------------------------- */

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width: Math.floor(width), height: Math.floor(height) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const fitToView = useCallback(() => {
    if (!size.width || !size.height) return;
    setView(
      computeFitTransform(imageWidth, imageHeight, size.width, size.height),
    );
  }, [imageWidth, imageHeight, size.width, size.height]);

  // Fit once, the first time this image is shown at a usable size. After that
  // the user's own zoom is theirs to keep, even if the window is resized.
  const fittedFor = useRef<string>("");
  useEffect(() => {
    if (!size.width || !size.height) return;
    if (fittedFor.current === image.src) return;
    fittedFor.current = image.src;
    fitToView();
  }, [image.src, size.width, size.height, fitToView]);

  useEffect(() => {
    onViewChange?.(view);
  }, [view, onViewChange]);

  useEffect(() => {
    onStageReady?.(stageRef.current);
    return () => onStageReady?.(null);
    // Re-run when the stage first exists (after the first paint with a size).
  }, [onStageReady, size.width, size.height]);

  /* --- keyboard ------------------------------------------------------- */

  useEffect(() => {
    function isTypingTarget(target: EventTarget | null) {
      const element = target as HTMLElement | null;
      return !!element && /^(INPUT|TEXTAREA|SELECT)$/.test(element.tagName);
    }

    function onKeyDown(event: KeyboardEvent) {
      if (isTypingTarget(event.target)) return;

      if (event.code === "Space") {
        event.preventDefault();
        setSpaceHeld(true);
        return;
      }
      if (event.key === "Escape") {
        select(null);
        setTextEditor(null);
        return;
      }
      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedId
      ) {
        event.preventDefault();
        deleteAnnotation(selectedId);
      }
    }
    function onKeyUp(event: KeyboardEvent) {
      if (event.code === "Space") setSpaceHeld(false);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [selectedId, deleteAnnotation, select]);

  // Focus the text field once it is on screen. Doing this with autoFocus
  // inside the click handler does not survive the browser's own focus work.
  const isTextEditorOpen = textEditor !== null;
  useEffect(() => {
    if (isTextEditorOpen) textInputRef.current?.focus();
  }, [isTextEditorOpen]);

  /* --- pointer helpers ------------------------------------------------ */

  /** Pointer position relative to the stage, from a raw DOM event. */
  const screenPointOf = useCallback((event: MouseEvent): Point | null => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }, []);

  /**
   * Screen -> image pixels. Every pointer coordinate crosses this line once,
   * on the way in, and is in image space from then on.
   */
  const imagePointOf = useCallback(
    (event: MouseEvent): Point | null => {
      const stage = stageRef.current;
      const screen = screenPointOf(event);
      if (!stage || !screen) return null;
      return toImageSpace(stage, screen);
    },
    [screenPointOf],
  );

  /* --- zoom ------------------------------------------------------------ */

  function handleWheel(event: Konva.KonvaEventObject<WheelEvent>) {
    event.evt.preventDefault();
    const stage = stageRef.current;
    const pointer = stage?.getPointerPosition();
    if (!pointer) return;
    const factor = event.evt.deltaY > 0 ? 1 / WHEEL_ZOOM_STEP : WHEEL_ZOOM_STEP;
    setView((current) =>
      zoomAroundPoint(current, clampScale(current.scale * factor), pointer),
    );
  }

  const zoomBy = useCallback(
    (factor: number) => {
      const anchor = { x: size.width / 2, y: size.height / 2 };
      setView((current) =>
        zoomAroundPoint(current, clampScale(current.scale * factor), anchor),
      );
    },
    [size.width, size.height],
  );

  /* --- panning --------------------------------------------------------- */

  function startPan(event: MouseEvent) {
    const start = { x: event.clientX, y: event.clientY };
    let origin: Point = { x: 0, y: 0 };
    setView((current) => {
      origin = { x: current.x, y: current.y };
      return current;
    });

    function onMove(moveEvent: MouseEvent) {
      setView((current) => ({
        ...current,
        x: origin.x + (moveEvent.clientX - start.x),
        y: origin.y + (moveEvent.clientY - start.y),
      }));
    }
    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    }
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  /* --- drawing --------------------------------------------------------- */

  function startDraw(event: MouseEvent) {
    const origin = imagePointOf(event);
    if (!origin) return;

    let latest: Draft = {
      shape: tool as Draft["shape"],
      origin,
      current: origin,
      points: [origin.x, origin.y],
      // Same colour the store will give the finished shape, so the preview
      // does not change colour the moment you let go.
      color: nextColor(),
      strokeWidth: activeStrokeWidth,
    };
    setDraft(latest);

    function onMove(moveEvent: MouseEvent) {
      const point = imagePointOf(moveEvent);
      if (!point) return;

      let points = latest.points;
      if (latest.shape === "freehand") {
        // Only record a point once the pointer has moved a couple of screen
        // pixels, or a slow hand produces thousands of near-identical points.
        const lastX = points[points.length - 2];
        const lastY = points[points.length - 1];
        const minimumStep = 2 / view.scale;
        if (Math.hypot(point.x - lastX, point.y - lastY) >= minimumStep) {
          points = [...points, point.x, point.y];
        }
      }
      latest = { ...latest, current: point, points };
      setDraft(latest);
    }

    function onUp() {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
      setDraft(null);
      commitDraft(latest);
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
  }

  function commitDraft(finished: Draft) {
    const { origin, current, color, strokeWidth } = finished;
    const dragged = distance(origin, current);

    switch (finished.shape) {
      case "circle": {
        if (dragged < MIN_DRAG_DISTANCE) return;
        addAnnotation({
          shape: "circle",
          geometry: { cx: origin.x, cy: origin.y, r: dragged },
          color,
          strokeWidth,
        });
        return;
      }
      case "rect": {
        const box = normalizeBox({
          x: origin.x,
          y: origin.y,
          width: current.x - origin.x,
          height: current.y - origin.y,
        });
        if (box.width < MIN_DRAG_DISTANCE || box.height < MIN_DRAG_DISTANCE) {
          return;
        }
        addAnnotation({ shape: "rect", geometry: box, color, strokeWidth });
        return;
      }
      case "arrow": {
        if (dragged < MIN_DRAG_DISTANCE) return;
        addAnnotation({
          shape: "arrow",
          geometry: { x1: origin.x, y1: origin.y, x2: current.x, y2: current.y },
          color,
          strokeWidth,
        });
        return;
      }
      case "freehand": {
        if (finished.points.length < 4) return;
        addAnnotation({
          shape: "freehand",
          geometry: { points: finished.points },
          color,
          strokeWidth,
        });
        return;
      }
      case "text":
        // Handled by the text editor overlay.
        return;
    }
  }

  /* --- text editing ----------------------------------------------------- */

  function commitTextEditor() {
    if (!textEditor) return;
    const value = textEditor.value.trim();

    if (textEditor.annotationId) {
      if (value) updateAnnotation(textEditor.annotationId, { text: value });
      else deleteAnnotation(textEditor.annotationId);
    } else if (value) {
      addAnnotation({
        shape: "text",
        geometry: {
          x: textEditor.at.x,
          y: textEditor.at.y,
          fontSize: Math.round(16 * unit),
        } satisfies TextGeometry,
        text: value,
        strokeWidth: activeStrokeWidth,
      });
      // One label at a time: go back to the select tool so the new label can
      // be moved straight away.
      setTool("select");
    }
    setTextEditor(null);
  }

  function handleDoubleClick() {
    const selected = annotations.find((a) => a.id === selectedId);
    if (!selected || selected.shape !== "text") return;
    const g = selected.geometry as TextGeometry;
    setTextEditor({
      at: { x: g.x, y: g.y },
      value: selected.text ?? "",
      annotationId: selected.id,
    });
  }

  /* --- stage events ----------------------------------------------------- */

  function handleMouseDown(event: Konva.KonvaEventObject<MouseEvent>) {
    const native = event.evt;

    // Middle button always pans, whatever tool is active.
    if (panMode || native.button === 1) {
      native.preventDefault();
      startPan(native);
      return;
    }
    if (native.button !== 0) return;

    if (textEditor) {
      commitTextEditor();
      return;
    }
    // Text is placed on click, not on mousedown: an input focused during
    // mousedown loses the focus again when the browser finishes handling
    // the click, and the field would close before a key reached it.
    if (tool === "text") return;

    if (isDrawingTool) {
      startDraw(native);
      return;
    }
    // Select tool: a click that reached the stage itself hit empty space.
    if (event.target === event.target.getStage()) select(null);
  }

  function handleClick(event: Konva.KonvaEventObject<MouseEvent>) {
    if (tool !== "text" || textEditor) return;
    const origin = imagePointOf(event.evt);
    if (origin) setTextEditor({ at: origin, value: "" });
  }

  function handleShapeDragEnd(id: string, dx: number, dy: number) {
    const annotation = annotations.find((a) => a.id === id);
    if (!annotation) return;
    patchAnnotationLive(id, {
      geometry: translateGeometry(annotation.shape, annotation.geometry, dx, dy),
    });
  }

  function handleHandleDrag(id: string, geometry: Geometry) {
    patchAnnotationLive(id, { geometry });
  }

  const selected = annotations.find((a) => a.id === selectedId) ?? null;
  const cursor = panMode ? "grab" : isDrawingTool ? "crosshair" : "default";

  // Where to put the HTML text input, in screen pixels over the canvas.
  const textEditorScreenPoint = textEditor
    ? imageToScreen(view, textEditor.at)
    : null;

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
      style={{ cursor }}
      onContextMenu={(event) => event.preventDefault()}
    >
      {size.width > 0 && size.height > 0 && (
        <Stage
          ref={stageRef}
          width={size.width}
          height={size.height}
          scaleX={view.scale}
          scaleY={view.scale}
          x={view.x}
          y={view.y}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onClick={handleClick}
          onDblClick={handleDoubleClick}
        >
          {/* The image never needs to answer a click, so it does not listen. */}
          <Layer listening={false} imageSmoothingEnabled={view.scale < 1}>
            <KonvaImage
              image={image}
              width={imageWidth}
              height={imageHeight}
              perfectDrawEnabled={false}
            />
            {/* A hairline edge, so a pale image still reads as a sheet.
                It is editing chrome, not annotation, so the flattened PNG
                export hides everything named export-exclude. */}
            <Rect
              name="export-exclude"
              width={imageWidth}
              height={imageHeight}
              stroke="rgba(15, 23, 42, 0.18)"
              strokeWidth={1 / view.scale}
              perfectDrawEnabled={false}
            />
          </Layer>

          <Layer>
            {annotations.map((annotation) => (
              <AnnotationShape
                key={annotation.id}
                annotation={annotation}
                isSelected={annotation.id === selectedId}
                viewScale={view.scale}
                interactive={!isDrawingTool && !panMode}
                onSelect={select}
                onDragStart={beginHistoryStep}
                onDragEnd={handleShapeDragEnd}
              />
            ))}

            {draft && <DraftShape draft={draft} />}

            {selected && !isDrawingTool && !panMode && (
              <SelectionHandles
                annotation={selected}
                viewScale={view.scale}
                onDragStart={beginHistoryStep}
                onChange={handleHandleDrag}
              />
            )}
          </Layer>
        </Stage>
      )}

      {textEditor && textEditorScreenPoint && (
        <input
          ref={textInputRef}
          value={textEditor.value}
          placeholder={t.editor.textPlaceholder}
          onChange={(event) =>
            setTextEditor({ ...textEditor, value: event.target.value })
          }
          onKeyDown={(event) => {
            if (event.key === "Enter") commitTextEditor();
            if (event.key === "Escape") setTextEditor(null);
          }}
          onBlur={commitTextEditor}
          className="border-primary absolute z-10 rounded-md border-2 bg-white px-2 py-1 text-sm shadow-lg outline-none"
          style={{
            left: textEditorScreenPoint.x,
            top: textEditorScreenPoint.y,
            minWidth: 160,
          }}
        />
      )}

      <CanvasControls
        scale={view.scale}
        onFit={fitToView}
        onZoomIn={() => zoomBy(1.25)}
        onZoomOut={() => zoomBy(1 / 1.25)}
      />
    </div>
  );
}

/* Zoom controls, bottom-left of the canvas, as in the client's mockup. */
function CanvasControls({
  scale,
  onFit,
  onZoomIn,
  onZoomOut,
}: {
  scale: number;
  onFit: () => void;
  onZoomIn: () => void;
  onZoomOut: () => void;
}) {
  const t = useStrings();
  return (
    <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full border border-border/70 bg-white/90 px-1.5 py-1 shadow-sm backdrop-blur">
      <button
        type="button"
        onClick={onZoomOut}
        className="text-muted-foreground hover:bg-muted flex size-7 items-center justify-center rounded-full text-lg leading-none transition"
        aria-label={t.editor.zoomOut}
      >
        &minus;
      </button>
      <button
        type="button"
        onClick={onFit}
        className="hover:bg-muted min-w-14 rounded-full px-2 py-1 text-xs font-medium tabular-nums transition"
        title={t.editor.zoomToFit}
      >
        {Math.round(scale * 100)}%
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        className="text-muted-foreground hover:bg-muted flex size-7 items-center justify-center rounded-full text-lg leading-none transition"
        aria-label={t.editor.zoomIn}
      >
        +
      </button>
    </div>
  );
}
