"use client";

import { Arrow, Circle, Line, Rect } from "react-konva";

import { distance, normalizeBox, type Point } from "@/lib/geometry";
import type { ShapeKind } from "@/lib/types";

/**
 * The shape currently being dragged out, before the mouse is released.
 *
 * It is deliberately NOT in the store: a draft changes on every mouse move,
 * and pushing sixty snapshots a second onto the undo stack would be absurd.
 * Only the finished shape is committed.
 */
export interface Draft {
  shape: ShapeKind;
  /** Where the drag started, in image pixels. */
  origin: Point;
  /** Where the pointer is now, in image pixels. */
  current: Point;
  /** Freehand trail, flat [x, y, x, y, ...] in image pixels. */
  points: number[];
  color: string;
  strokeWidth: number;
}

export function DraftShape({ draft }: { draft: Draft }) {
  const common = {
    stroke: draft.color,
    strokeWidth: draft.strokeWidth,
    opacity: 0.85,
    listening: false,
    perfectDrawEnabled: false,
  };

  switch (draft.shape) {
    case "circle":
      return (
        <Circle
          x={draft.origin.x}
          y={draft.origin.y}
          radius={distance(draft.origin, draft.current)}
          {...common}
        />
      );
    case "rect": {
      const box = normalizeBox({
        x: draft.origin.x,
        y: draft.origin.y,
        width: draft.current.x - draft.origin.x,
        height: draft.current.y - draft.origin.y,
      });
      return (
        <Rect
          x={box.x}
          y={box.y}
          width={box.width}
          height={box.height}
          {...common}
        />
      );
    }
    case "arrow":
      return (
        <Arrow
          points={[
            draft.origin.x,
            draft.origin.y,
            draft.current.x,
            draft.current.y,
          ]}
          pointerLength={draft.strokeWidth * 4}
          pointerWidth={draft.strokeWidth * 3.5}
          fill={draft.color}
          {...common}
        />
      );
    case "freehand":
      return (
        <Line
          points={draft.points}
          lineCap="round"
          lineJoin="round"
          {...common}
        />
      );
    case "text":
      // Text is placed with a single click and then typed into an HTML input,
      // so there is nothing to preview while dragging.
      return null;
  }
}
