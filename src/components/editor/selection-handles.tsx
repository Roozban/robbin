"use client";

import { Circle, Group, Rect } from "react-konva";
import type Konva from "konva";

import { boundingBoxOf, normalizeBox, type Point } from "@/lib/geometry";
import type {
  Annotation,
  ArrowGeometry,
  CircleGeometry,
  Geometry,
  RectGeometry,
} from "@/lib/types";

/**
 * Resize handles for the selected annotation.
 *
 * Konva ships a Transformer, but it works by putting a scale/rotation on the
 * node, which would have to be unpicked and folded back into image-pixel
 * geometry on every change. Plain handles are less code and there is nowhere
 * for a rounding error to hide: a handle's position IS the geometry.
 *
 * The handles are counter-scaled by 1 / viewScale so they stay a comfortable
 * size on screen at any zoom.
 */

const HANDLE_RADIUS = 6;

interface SelectionHandlesProps {
  annotation: Annotation;
  viewScale: number;
  /** Called once when a drag starts, to take an undo snapshot. */
  onDragStart: () => void;
  /** Called on every move with the new geometry, in image pixels. */
  onChange: (id: string, geometry: Geometry) => void;
}

export function SelectionHandles({
  annotation,
  viewScale,
  onDragStart,
  onChange,
}: SelectionHandlesProps) {
  const handles = handlePositionsFor(annotation);
  const box = boundingBoxOf(annotation);
  // A little breathing room, in screen pixels, so the outline does not sit
  // exactly on top of the shape's own stroke.
  const inset = 6 / viewScale;

  // Named so the flattened PNG export can hide it: a selection box is
  // editing chrome, not something the user drew.
  return (
    <Group name="export-exclude" listening>
      {/* Dashed outline: what is selected, without restyling the shape. */}
      <Rect
        x={box.x - inset}
        y={box.y - inset}
        width={box.width + inset * 2}
        height={box.height + inset * 2}
        stroke="#4f46e5"
        strokeWidth={1 / viewScale}
        dash={[5 / viewScale, 4 / viewScale]}
        listening={false}
        perfectDrawEnabled={false}
      />
      {handles.map((handle) => (
        <Circle
          key={handle.key}
          x={handle.point.x}
          y={handle.point.y}
          radius={HANDLE_RADIUS / viewScale}
          fill="#ffffff"
          stroke="#4f46e5"
          strokeWidth={2 / viewScale}
          draggable
          onDragStart={onDragStart}
          onDragMove={(event: Konva.KonvaEventObject<DragEvent>) => {
            // The handle lives in the image's coordinate space, so its
            // position after a drag is already in image pixels.
            const node = event.target;
            onChange(
              annotation.id,
              handle.apply(annotation, { x: node.x(), y: node.y() }),
            );
          }}
          // Do not let a handle drag also drag the shape underneath it.
          onMouseDown={(event) => {
            event.cancelBubble = true;
          }}
          perfectDrawEnabled={false}
        />
      ))}
    </Group>
  );
}

interface HandleSpec {
  key: string;
  point: Point;
  /** Given the handle's new position, produce the new geometry. */
  apply: (annotation: Annotation, next: Point) => Geometry;
}

function handlePositionsFor(annotation: Annotation): HandleSpec[] {
  switch (annotation.shape) {
    case "circle": {
      const g = annotation.geometry as CircleGeometry;
      return [
        {
          key: "radius",
          point: { x: g.cx + g.r, y: g.cy },
          apply: (a, next) => {
            const c = a.geometry as CircleGeometry;
            return {
              ...c,
              r: Math.max(1, Math.hypot(next.x - c.cx, next.y - c.cy)),
            };
          },
        },
      ];
    }

    case "rect": {
      const g = normalizeBox(annotation.geometry as RectGeometry);
      const corners: [string, Point][] = [
        ["top-left", { x: g.x, y: g.y }],
        ["top-right", { x: g.x + g.width, y: g.y }],
        ["bottom-right", { x: g.x + g.width, y: g.y + g.height }],
        ["bottom-left", { x: g.x, y: g.y + g.height }],
      ];
      return corners.map(([key, point]) => ({
        key,
        point,
        apply: (a, next) => {
          const box = normalizeBox(a.geometry as RectGeometry);
          // Keep the corner diagonally opposite the one being dragged fixed.
          const fixed = {
            x: key.includes("left") ? box.x + box.width : box.x,
            y: key.includes("top") ? box.y + box.height : box.y,
          };
          return normalizeBox({
            x: fixed.x,
            y: fixed.y,
            width: next.x - fixed.x,
            height: next.y - fixed.y,
          });
        },
      }));
    }

    case "arrow": {
      const g = annotation.geometry as ArrowGeometry;
      return [
        {
          key: "tail",
          point: { x: g.x1, y: g.y1 },
          apply: (a, next) => ({
            ...(a.geometry as ArrowGeometry),
            x1: next.x,
            y1: next.y,
          }),
        },
        {
          key: "head",
          point: { x: g.x2, y: g.y2 },
          apply: (a, next) => ({
            ...(a.geometry as ArrowGeometry),
            x2: next.x,
            y2: next.y,
          }),
        },
      ];
    }

    // A freehand stroke and a text label are moved, not resized. Text size is
    // changed from the details panel instead.
    case "freehand":
    case "text":
      return [];
  }
}
