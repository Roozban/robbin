import type Konva from "konva";

import { stripExtension } from "./documents";
import type { Annotation, Doc, ExportedAnnotationFile } from "./types";

/**
 * Saving produces three artifacts, and the JSON is the source of truth.
 *
 *   1. the original file, byte for byte as it was opened
 *   2. the annotations as JSON, in image-pixel coordinates
 *   3. a flattened PNG with the shapes burned in
 *
 * The PNG is DERIVED OUTPUT. It is generated on demand and never stored,
 * because once an annotation exists only as pixels it can never again be
 * moved, recoloured, counted, measured or exported - it has stopped being
 * data and become a picture of data.
 */

/** Hand a blob to the browser as a download. */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Give the download a moment to start before the URL goes away.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

/** The JSON that travels next to the original file. */
export function buildAnnotationFile(
  doc: Doc,
  annotations: Annotation[],
): ExportedAnnotationFile {
  return {
    format: "yaakhte-annotations",
    version: 1,
    document: {
      id: doc.id,
      name: doc.name,
      type: doc.type,
      width: doc.width,
      height: doc.height,
      tags: doc.tags,
      sourceVideoId: doc.sourceVideoId,
      sourceTimeSec: doc.sourceTimeSec,
    },
    // Spelled out in the file itself, so whoever opens this in five years
    // never has to guess what the numbers mean.
    coordinateSystem: "image-pixels",
    annotations: [...annotations].sort((a, b) => a.number - b.number),
    exportedAt: new Date().toISOString(),
  };
}

export function annotationJsonBlob(
  doc: Doc,
  annotations: Annotation[],
): Blob {
  const json = JSON.stringify(buildAnnotationFile(doc, annotations), null, 2);
  return new Blob([json], { type: "application/json" });
}

/**
 * Render the image with its annotations drawn on top, at the image's own
 * full resolution.
 *
 * The trick: the stage is already showing the picture at some zoom level.
 * Ask Konva for exactly the rectangle the image occupies on screen, at a
 * pixel ratio of 1/zoom. The output then comes out at the image's real
 * pixel size, and everything in it - stroke widths, text, the numbered
 * badges that are deliberately kept a constant size on screen - lands in
 * the same proportions the user was looking at.
 */
export async function renderFlattenedPng(
  stage: Konva.Stage,
  doc: Doc,
): Promise<Blob> {
  const scale = stage.scaleX();

  // Anything that is editing chrome rather than annotation - the sheet
  // outline, the selection box, the drag handles - is marked with this name
  // and hidden for the capture.
  const chrome = stage.find(".export-exclude");
  chrome.forEach((node) => node.hide());

  try {
    const canvas = stage.toCanvas({
      x: stage.x(),
      y: stage.y(),
      width: doc.width * scale,
      height: doc.height * scale,
      pixelRatio: 1 / scale,
    });

    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("The flattened image could not be created."));
      }, "image/png");
    });
  } finally {
    chrome.forEach((node) => node.show());
  }
}

/* ------------------------------------------------------------------ *
 *  File names. All three artifacts share a stem, so they sort together.
 * ------------------------------------------------------------------ */

export function exportStem(doc: Doc): string {
  return stripExtension(doc.name).replace(/[\\/:*?"<>|]/g, "-");
}

export function originalFileName(doc: Doc): string {
  return doc.name;
}

export function annotationFileName(doc: Doc): string {
  return `${exportStem(doc)}.annotations.json`;
}

export function flattenedFileName(doc: Doc): string {
  return `${exportStem(doc)}.annotated.png`;
}
