"use client";

import { Arrow, Circle, Group, Line, Rect, Text } from "react-konva";
import type Konva from "konva";

import { contrastingTextColor } from "@/lib/colors";
import { badgeAnchorOf, normalizeBox } from "@/lib/geometry";
import type {
  Annotation,
  ArrowGeometry,
  CircleGeometry,
  FreehandGeometry,
  RectGeometry,
  TextGeometry,
} from "@/lib/types";

/**
 * Draws one annotation on the Konva stage.
 *
 * Everything here is in IMAGE PIXELS - the numbers come straight out of
 * `annotation.geometry` and are handed to Konva unchanged. The stage's scale
 * and position turn them into screen pixels while drawing. See
 * src/lib/geometry.ts.
 *
 * The only exception is the numbered badge, which is counter-scaled by
 * 1 / viewScale so it stays the same size on screen however far you zoom.
 */

const BADGE_RADIUS = 11;
const BADGE_FONT_SIZE = 12;
const BADGE_GAP = 8;

interface AnnotationShapeProps {
  annotation: Annotation;
  isSelected: boolean;
  /** Current stage scale, used to keep screen-sized chrome screen-sized. */
  viewScale: number;
  /** False while a drawing tool is active, so shapes do not steal clicks. */
  interactive: boolean;
  onSelect: (id: string) => void;
  onDragStart: () => void;
  onDragEnd: (id: string, dx: number, dy: number) => void;
}

export function AnnotationShape({
  annotation,
  isSelected,
  viewScale,
  interactive,
  onSelect,
  onDragStart,
  onDragEnd,
}: AnnotationShapeProps) {
  const { color, strokeWidth } = annotation;

  // A thin stroke is hard to click. Give every shape a generous invisible hit
  // area, at least ~12 screen pixels wide whatever the zoom.
  const hitStrokeWidth = Math.max(strokeWidth * 2, 12 / viewScale);

  const common = {
    stroke: color,
    strokeWidth,
    hitStrokeWidth,
    // Konva's "perfect draw" buffers each shape to an offscreen canvas. We do
    // not need it (no fill + stroke overlap worth correcting) and it costs a
    // lot on big images.
    perfectDrawEnabled: false,
    shadowForStrokeEnabled: false,
  };

  function handleDragEnd(event: Konva.KonvaEventObject<DragEvent>) {
    const group = event.target;
    // The group lives in the image's coordinate space, so its x/y after a
    // drag IS the movement in image pixels. Report it and snap back to zero;
    // the store applies the delta to the stored geometry.
    const dx = group.x();
    const dy = group.y();
    group.position({ x: 0, y: 0 });
    onDragEnd(annotation.id, dx, dy);
  }

  return (
    <Group
      draggable={interactive && isSelected}
      onDragStart={onDragStart}
      onDragEnd={handleDragEnd}
      onMouseDown={(event) => {
        if (!interactive) return;
        event.cancelBubble = true;
        onSelect(annotation.id);
      }}
      onTap={() => interactive && onSelect(annotation.id)}
      listening={interactive}
    >
      {renderBody(annotation, common, isSelected)}
      <NumberBadge annotation={annotation} viewScale={viewScale} />
    </Group>
  );
}

type CommonShapeProps = {
  stroke: string;
  strokeWidth: number;
  hitStrokeWidth: number;
  perfectDrawEnabled: boolean;
  shadowForStrokeEnabled: boolean;
};

function renderBody(
  annotation: Annotation,
  common: CommonShapeProps,
  isSelected: boolean,
) {
  const selectionDash = isSelected
    ? { dash: [common.strokeWidth * 3, common.strokeWidth * 2] }
    : {};

  switch (annotation.shape) {
    case "circle": {
      const g = annotation.geometry as CircleGeometry;
      return (
        <Circle x={g.cx} y={g.cy} radius={g.r} {...common} {...selectionDash} />
      );
    }
    case "rect": {
      const g = normalizeBox(annotation.geometry as RectGeometry);
      return (
        <Rect
          x={g.x}
          y={g.y}
          width={g.width}
          height={g.height}
          {...common}
          {...selectionDash}
        />
      );
    }
    case "arrow": {
      const g = annotation.geometry as ArrowGeometry;
      return (
        <Arrow
          points={[g.x1, g.y1, g.x2, g.y2]}
          pointerLength={common.strokeWidth * 4}
          pointerWidth={common.strokeWidth * 3.5}
          fill={common.stroke}
          {...common}
          {...selectionDash}
        />
      );
    }
    case "freehand": {
      const g = annotation.geometry as FreehandGeometry;
      return (
        <Line
          points={g.points}
          lineCap="round"
          lineJoin="round"
          {...common}
          {...selectionDash}
        />
      );
    }
    case "text": {
      const g = annotation.geometry as TextGeometry;
      return (
        <Text
          x={g.x}
          y={g.y}
          text={annotation.text ?? ""}
          fontSize={g.fontSize}
          fontStyle="600"
          fill={annotation.color}
          // Give text a quiet halo so it stays readable on a busy smear.
          stroke="#ffffff"
          strokeWidth={g.fontSize * 0.08}
          fillAfterStrokeEnabled
          perfectDrawEnabled={false}
        />
      );
    }
  }
}

/**
 * The display number. Counter-scaled so it is always legible, and drawn with
 * the annotation's colour behind it so colour and number agree.
 */
function NumberBadge({
  annotation,
  viewScale,
}: {
  annotation: Annotation;
  viewScale: number;
}) {
  const anchor = badgeAnchorOf(annotation);
  const label = String(annotation.number);

  return (
    <Group
      x={anchor.x}
      y={anchor.y}
      scaleX={1 / viewScale}
      scaleY={1 / viewScale}
      listening={false}
    >
      <Circle
        y={-(BADGE_RADIUS + BADGE_GAP)}
        radius={BADGE_RADIUS}
        fill={annotation.color}
        stroke="#ffffff"
        strokeWidth={2}
        perfectDrawEnabled={false}
      />
      <Text
        x={-BADGE_RADIUS}
        y={-(BADGE_RADIUS + BADGE_GAP) - BADGE_FONT_SIZE / 2}
        width={BADGE_RADIUS * 2}
        height={BADGE_FONT_SIZE}
        align="center"
        text={label}
        fontSize={BADGE_FONT_SIZE}
        fontStyle="bold"
        fill={contrastingTextColor(annotation.color)}
        perfectDrawEnabled={false}
      />
    </Group>
  );
}
