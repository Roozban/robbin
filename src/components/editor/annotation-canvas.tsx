"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Image as KonvaImage, Layer, Stage } from "react-konva";
import type Konva from "konva";

import { AnnotationShape } from "@/components/editor/annotation-shape";
import { DraftShape, type Draft } from "@/components/editor/draft-shape";
import {
  clampScale,
  computeFitTransform,
  distance,
  toImageSpace,
  zoomAroundPoint,
  type Point,
  type ViewTransform,
} from "@/lib/geometry";
import { translateGeometry } from "@/lib/geometry";
import { useEditorStore } from "@/store/editor-store";

interface AnnotationCanvasProps {
  /** The decoded image. Konva draws this straight to the canvas. */
  image: HTMLImageElement;
  imageWidth: number;
  imageHeight: number;
  /** Handed the Konva stage so the export code can call stage.toDataURL(). */
  onStageReady?: (stage: Konva.Stage | null) => void;
  /** Reports the current zoom so the toolbar can show it. */
  onViewChange?: (view: ViewTransform) => void;
}

export interface CanvasHandle {
  fitToView: () => void;
  zoomBy: (factor: number) => void;
}

/** How much one wheel notch zooms. */
const WHEEL_ZOOM_STEP = 1.12;
/** A click shorter than this many image pixels is a click, not a drag. */
const MIN_DRAG_DISTANCE = 2;

export function AnnotationCanvas({
  image,
  imageWidth,
  imageHeight,
  onStageReady,
  onViewChange,
}: AnnotationCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage | null>(null);

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [view, setView] = useState<ViewTransform>({ scale: 1, x: 0, y: 0 });
  const [draft, setDraft] = useState<Draft | null>(null);
  const [spaceHeld, setSpaceHeld] = useState(false);

  const tool = useEditorStore((s) => s.tool);
  const annotations = useEditorStore((s) => s.present);
  const selectedId = useEditorStore((s) => s.selectedId);
  const activeColor = useEditorStore((s) => s.activeColor);
  const activeStrokeWidth = useEditorStore((s) => s.activeStrokeWidth);
  const select = useEditorStore((s) => s.select);
  const addAnnotation = useEditorStore((s) => s.addAnnotation);
  const beginHistoryStep = useEditorStore((s) => s.beginHistoryStep);
  const updateGeometryLive = useEditorStore((s) => s.updateGeometryLive);

  const isDrawingTool = tool !== "select" && tool !== "pan";
  const panMode = tool === "pan" || spaceHeld;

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

  // Fit when the image changes or the viewport first gets a size.
  const fittedFor = useRef<string>("");
  useEffect(() => {
    const key = `${image.src}:${size.width}x${size.height}`;
    if (!size.width || !size.height || fittedFor.current === key) return;
    // Only auto-fit the first time we see this image at a usable size; after
    // that the user's own zoom is theirs to keep.
    if (!fittedFor.current.startsWith(image.src)) fitToView();
    fittedFor.current = key;
  }, [image.src, size.width, size.height, fitToView]);

  useEffect(() => {
    onViewChange?.(view);
  }, [view, onViewChange]);

  useEffect(() => {
    onStageReady?.(stageRef.current);
    return () => onStageReady?.(null);
  }, [onStageReady]);

  /* --- space bar = temporary pan ------------------------------------- */

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.code !== "Space") return;
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA)$/.test(target.tagName)) return;
      event.preventDefault();
      setSpaceHeld(true);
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
  }, []);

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
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const direction = event.evt.deltaY > 0 ? 1 / WHEEL_ZOOM_STEP : WHEEL_ZOOM_STEP;
    const nextScale = clampScale(view.scale * direction);
    setView(zoomAroundPoint(view, nextScale, pointer));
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
    const origin = { x: view.x, y: view.y };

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

    const started: Draft = {
      shape: tool as Draft["shape"],
      origin,
      current: origin,
      points: [origin.x, origin.y],
      color: activeColor,
      strokeWidth: activeStrokeWidth,
    };
    setDraft(started);

    let latest = started;

    function onMove(moveEvent: MouseEvent) {
      const point = imagePointOf(moveEvent);
      if (!point) return;
      latest = {
        ...latest,
        current: point,
        points:
          latest.shape === "freehand"
            ? [...latest.points, point.x, point.y]
            : latest.points,
      };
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
    const { origin, current } = finished;

    if (finished.shape === "circle") {
      const radius = distance(origin, current);
      if (radius < MIN_DRAG_DISTANCE) return;
      addAnnotation({
        shape: "circle",
        geometry: { cx: origin.x, cy: origin.y, r: radius },
        color: finished.color,
        strokeWidth: finished.strokeWidth,
      });
    }
  }

  /* --- stage events ---------------------------------------------------- */

  function handleMouseDown(event: Konva.KonvaEventObject<MouseEvent>) {
    const native = event.evt;
    const isMiddleButton = native.button === 1;

    if (panMode || isMiddleButton) {
      native.preventDefault();
      startPan(native);
      return;
    }
    if (native.button !== 0) return;

    if (isDrawingTool) {
      startDraw(native);
      return;
    }
    // Select tool: a click that reached the stage itself hit empty space.
    if (event.target === event.target.getStage()) select(null);
  }

  function handleShapeDragEnd(id: string, dx: number, dy: number) {
    const annotation = annotations.find((a) => a.id === id);
    if (!annotation) return;
    updateGeometryLive(
      id,
      translateGeometry(annotation.shape, annotation.geometry, dx, dy),
    );
  }

  const cursor = panMode ? "grab" : isDrawingTool ? "crosshair" : "default";

  return (
    <div
      ref={containerRef}
      className="relative h-full w-full overflow-hidden"
      style={{ cursor }}
      // Konva puts a canvas inside; stop the browser's own drag/selection.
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
        >
          {/* The image never needs to answer a click, so it does not listen. */}
          <Layer listening={false} imageSmoothingEnabled={view.scale < 1}>
            <KonvaImage
              image={image}
              width={imageWidth}
              height={imageHeight}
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
          </Layer>
        </Stage>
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
  return (
    <div className="absolute bottom-4 left-4 flex items-center gap-1 rounded-full border border-border/70 bg-white/90 px-1.5 py-1 shadow-sm backdrop-blur">
      <button
        type="button"
        onClick={onZoomOut}
        className="flex size-7 items-center justify-center rounded-full text-lg leading-none text-muted-foreground transition hover:bg-muted"
        aria-label="Zoom out"
      >
        &minus;
      </button>
      <button
        type="button"
        onClick={onFit}
        className="min-w-14 rounded-full px-2 py-1 text-xs font-medium tabular-nums text-foreground transition hover:bg-muted"
      >
        {Math.round(scale * 100)}%
      </button>
      <button
        type="button"
        onClick={onZoomIn}
        className="flex size-7 items-center justify-center rounded-full text-lg leading-none text-muted-foreground transition hover:bg-muted"
        aria-label="Zoom in"
      >
        +
      </button>
    </div>
  );
}
