/**
 * Core data model for Yaakhté.
 *
 * NOTE ON NAMING: the brief calls the file record a "Document". In TypeScript
 * that name collides with the DOM's global `Document`, which makes for very
 * confusing errors, so the type is called `Doc` here. The Dexie table is still
 * called `documents` and the exported JSON still says "document".
 */

/** The kinds of annotation a user can draw. */
export type ShapeKind = "circle" | "rect" | "arrow" | "freehand" | "text";

/**
 * ALL geometry below is in IMAGE PIXEL coordinates - the coordinate system of
 * the image file itself, not of the screen. See src/lib/geometry.ts.
 */
export interface CircleGeometry {
  cx: number;
  cy: number;
  r: number;
}

export interface RectGeometry {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ArrowGeometry {
  /** Tail of the arrow. */
  x1: number;
  y1: number;
  /** Head of the arrow (where it points). */
  x2: number;
  y2: number;
}

export interface FreehandGeometry {
  /** Flat list of coordinates: [x1, y1, x2, y2, ...], as Konva's Line wants. */
  points: number[];
}

export interface TextGeometry {
  x: number;
  y: number;
  /** Font size in image pixels, so text scales with the image like a shape does. */
  fontSize: number;
}

export type Geometry =
  | CircleGeometry
  | RectGeometry
  | ArrowGeometry
  | FreehandGeometry
  | TextGeometry;

export interface Annotation {
  id: string;
  documentId: string;
  /**
   * Display number shown next to the shape. Assigned once and never changed:
   * deleting #2 leaves #1, #3, #4 as they were. The number is what lets a
   * person say "look at #3", and it keeps working for the ~8% of men with a
   * colour vision deficiency and in greyscale print, where colour alone fails.
   */
  number: number;
  shape: ShapeKind;
  /** Shape-specific, always in image pixels. */
  geometry: Geometry;
  color: string;
  /** Stroke width in image pixels. */
  strokeWidth: number;
  /** Content of a text annotation. */
  text?: string;
  /** Free-text note attached to any annotation. */
  note?: string;
  /** Class id from the fixed review taxonomy. Separate from the free-text note. */
  label?: string;
  createdAt: number;
}

export interface Doc {
  id: string;
  name: string;
  type: "image" | "video";
  /** The original, untouched file. We never re-encode it. */
  blob: Blob;
  /** Natural pixel size. For a video, the size of a video frame. */
  width: number;
  height: number;
  tags: string[];
  /** Set when this image was extracted from a video (decision 5). */
  sourceVideoId?: string;
  sourceTimeSec?: number;
  createdAt: number;
  /** Small JPEG data URL used by the file browser. Derived, cheap to rebuild. */
  thumbnail?: string;
}

/** Shape of the annotation JSON we export next to the original file. */
export interface ExportedAnnotationFile {
  format: "yaakhte-annotations";
  version: 1;
  document: {
    id: string;
    name: string;
    type: "image" | "video";
    width: number;
    height: number;
    tags: string[];
    sourceVideoId?: string;
    sourceTimeSec?: number;
  };
  /** Stated explicitly so a future reader never has to guess. */
  coordinateSystem: "image-pixels";
  annotations: Annotation[];
  exportedAt: string;
}
