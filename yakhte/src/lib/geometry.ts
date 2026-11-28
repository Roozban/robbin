import type Konva from "konva";

import type {
  Annotation,
  ArrowGeometry,
  CircleGeometry,
  FreehandGeometry,
  Geometry,
  RectGeometry,
  TextGeometry,
} from "./types";

export interface Point {
  x: number;
  y: number;
}

export interface ViewTransform {
  /** Image pixels -> screen pixels. */
  scale: number;
  /** Screen position of the image's top-left corner, inside the stage. */
  x: number;
  y: number;
}

/* ------------------------------------------------------------------ *
 *  THE MOST IMPORTANT RULE IN THIS CODEBASE
 * ------------------------------------------------------------------ *
 *
 *  Annotation geometry is ALWAYS stored in IMAGE PIXEL coordinates -
 *  the coordinate system of the image file itself. A circle on a
 *  4000x3000 image is stored as { cx: 1820, cy: 940, r: 60 }, which
 *  means "1820 pixels from the left edge OF THE IMAGE".
 *
 *  It is NEVER stored in screen coordinates.
 *
 *  Screen coordinates depend on the window size, the zoom level, the
 *  pan offset, the device pixel ratio and the size of the monitor. All
 *  five change constantly. If geometry were stored in screen pixels,
 *  every saved annotation would drift the moment the user zoomed, or
 *  resized the window, or reopened the file on a different screen -
 *  silently pointing at the wrong cell.
 *
 *  So the conversion happens HERE, in the two functions below, and
 *  only at the edges of the app:
 *
 *    - pointer input  -> toImageSpace()   screen -> image, on input
 *    - rendering      -> the Konva stage's own scale/position transform
 *
 *  Nothing in between ever sees a screen coordinate. Every shape is
 *  drawn with its stored image-pixel numbers onto a stage that is
 *  scaled and translated; Konva does the mapping while drawing, and
 *  the stored numbers stay untouched forever.
 *
 * ------------------------------------------------------------------ */

/**
 * Convert a point in stage (screen) space to image-pixel space.
 *
 * Uses the stage's own transform, inverted, so it stays correct no matter how
 * the user has zoomed or panned.
 */
export function toImageSpace(stage: Konva.Stage, screenPoint: Point): Point {
  const transform = stage.getAbsoluteTransform().copy().invert();
  return transform.point(screenPoint);
}

/** Where the mouse is, in image pixels. Null when the pointer is off-stage. */
export function pointerInImageSpace(stage: Konva.Stage): Point | null {
  const pointer = stage.getPointerPosition();
  if (!pointer) return null;
  return toImageSpace(stage, pointer);
}

/**
 * The reverse direction: image pixels -> screen pixels.
 *
 * Only for UI chrome that has to be positioned in screen space (an HTML
 * input floating over the canvas) - never for storing anything. It takes the
 * ViewTransform rather than the stage, because it is called while rendering,
 * and it applies exactly the same scale and offset the stage does.
 */
export function imageToScreen(view: ViewTransform, imagePoint: Point): Point {
  return {
    x: view.x + imagePoint.x * view.scale,
    y: view.y + imagePoint.y * view.scale,
  };
}

/* ------------------------------------------------------------------ */

/** The scale and offset that centre a whole image inside the viewport. */
export function computeFitTransform(
  imageWidth: number,
  imageHeight: number,
  viewWidth: number,
  viewHeight: number,
  padding = 24,
): ViewTransform {
  if (!imageWidth || !imageHeight || !viewWidth || !viewHeight) {
    return { scale: 1, x: 0, y: 0 };
  }
  const usableWidth = Math.max(viewWidth - padding * 2, 1);
  const usableHeight = Math.max(viewHeight - padding * 2, 1);
  const scale = Math.min(usableWidth / imageWidth, usableHeight / imageHeight);
  return {
    scale,
    x: (viewWidth - imageWidth * scale) / 2,
    y: (viewHeight - imageHeight * scale) / 2,
  };
}

/**
 * Zoom around a fixed screen point (usually the mouse pointer), so that the
 * image pixel under the cursor stays under the cursor.
 *
 * That is the whole trick to zoom that feels right: work out which image pixel
 * the anchor is over at the old scale, then move the image so that same pixel
 * lands back under the anchor at the new scale.
 */
export function zoomAroundPoint(
  current: ViewTransform,
  nextScale: number,
  anchorScreen: Point,
): ViewTransform {
  const imagePoint = {
    x: (anchorScreen.x - current.x) / current.scale,
    y: (anchorScreen.y - current.y) / current.scale,
  };
  return {
    scale: nextScale,
    x: anchorScreen.x - imagePoint.x * nextScale,
    y: anchorScreen.y - imagePoint.y * nextScale,
  };
}

export const MIN_SCALE = 0.02;
export const MAX_SCALE = 40;

/**
 * One "annotation unit" for a given image, in image pixels.
 *
 * Stroke widths and font sizes are stored in image pixels (like everything
 * else), which means a sensible default depends on how big the image is: a
 * 3px stroke is bold on an 800px thumbnail and invisible on a 4000px scan.
 * So defaults are expressed as a multiple of this unit, which is roughly
 * "one pixel as seen on screen when the image is fitted to a normal window".
 */
export function annotationUnit(
  imageWidth: number,
  imageHeight: number,
): number {
  return Math.max(1, Math.min(imageWidth, imageHeight) / 800);
}

export function clampScale(scale: number): number {
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

/* ------------------------------------------------------------------ *
 *  Geometry helpers. Inputs and outputs are all in image pixels.
 * ------------------------------------------------------------------ */

export function distance(a: Point, b: Point): number {
  return Math.hypot(b.x - a.x, b.y - a.y);
}

export interface BoundingBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** A box dragged right-to-left has a negative width; fix that. */
export function normalizeBox(box: BoundingBox): BoundingBox {
  return {
    x: box.width < 0 ? box.x + box.width : box.x,
    y: box.height < 0 ? box.y + box.height : box.y,
    width: Math.abs(box.width),
    height: Math.abs(box.height),
  };
}

/** Bounding box of an annotation. Used for hit testing and badge placement. */
export function boundingBoxOf(annotation: Annotation): BoundingBox {
  const g = annotation.geometry;
  switch (annotation.shape) {
    case "circle": {
      const c = g as CircleGeometry;
      return { x: c.cx - c.r, y: c.cy - c.r, width: c.r * 2, height: c.r * 2 };
    }
    case "rect": {
      return normalizeBox(g as RectGeometry);
    }
    case "arrow": {
      const a = g as ArrowGeometry;
      return {
        x: Math.min(a.x1, a.x2),
        y: Math.min(a.y1, a.y2),
        width: Math.abs(a.x2 - a.x1),
        height: Math.abs(a.y2 - a.y1),
      };
    }
    case "freehand": {
      const f = g as FreehandGeometry;
      if (f.points.length < 2) return { x: 0, y: 0, width: 0, height: 0 };
      let minX = Infinity;
      let minY = Infinity;
      let maxX = -Infinity;
      let maxY = -Infinity;
      for (let i = 0; i < f.points.length; i += 2) {
        minX = Math.min(minX, f.points[i]);
        maxX = Math.max(maxX, f.points[i]);
        minY = Math.min(minY, f.points[i + 1]);
        maxY = Math.max(maxY, f.points[i + 1]);
      }
      return { x: minX, y: minY, width: maxX - minX, height: maxY - minY };
    }
    case "text": {
      const t = g as TextGeometry;
      // Rough: we do not measure text here, 0.6em per character is close
      // enough for a selection box and a badge anchor.
      const charWidth = t.fontSize * 0.6;
      return {
        x: t.x,
        y: t.y,
        width: Math.max((annotation.text?.length ?? 1) * charWidth, t.fontSize),
        height: t.fontSize * 1.25,
      };
    }
  }
}

/** Move an annotation's geometry by a delta in image pixels. */
export function translateGeometry(
  shape: Annotation["shape"],
  geometry: Geometry,
  dx: number,
  dy: number,
): Geometry {
  switch (shape) {
    case "circle": {
      const c = geometry as CircleGeometry;
      return { ...c, cx: c.cx + dx, cy: c.cy + dy };
    }
    case "rect": {
      const r = geometry as RectGeometry;
      return { ...r, x: r.x + dx, y: r.y + dy };
    }
    case "arrow": {
      const a = geometry as ArrowGeometry;
      return { x1: a.x1 + dx, y1: a.y1 + dy, x2: a.x2 + dx, y2: a.y2 + dy };
    }
    case "freehand": {
      const f = geometry as FreehandGeometry;
      return {
        points: f.points.map((value, index) =>
          index % 2 === 0 ? value + dx : value + dy,
        ),
      };
    }
    case "text": {
      const t = geometry as TextGeometry;
      return { ...t, x: t.x + dx, y: t.y + dy };
    }
  }
}

/** Where the numbered badge sits for an annotation, in image pixels. */
export function badgeAnchorOf(annotation: Annotation): Point {
  if (annotation.shape === "arrow") {
    // At the tail, so the badge never covers what the arrow points at.
    const a = annotation.geometry as ArrowGeometry;
    return { x: a.x1, y: a.y1 };
  }
  const box = boundingBoxOf(annotation);
  return { x: box.x + box.width / 2, y: box.y };
}
