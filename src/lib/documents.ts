import { db, newId } from "./db";
import type { Annotation, Doc } from "./types";

/**
 * Everything that creates, changes or removes a stored file.
 *
 * Components call these instead of touching Dexie directly, so there is one
 * place to look when something about storage changes.
 */

/** Longest edge of a library thumbnail, in pixels. */
const THUMBNAIL_SIZE = 400;

export function isVideoFile(file: File): boolean {
  return file.type.startsWith("video/");
}

export function isImageFile(file: File): boolean {
  return file.type.startsWith("image/");
}

/* ------------------------------------------------------------------ *
 *  Reading a file
 * ------------------------------------------------------------------ */

/** Decode an image blob into an <img> element. The caller revokes nothing. */
export function loadImageElement(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const image = new Image();
    image.onload = () => {
      // The element keeps its own copy of the decoded pixels, so the object
      // URL can go as soon as it has loaded.
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The image could not be decoded."));
    };
    image.src = url;
  });
}

/** Load a video far enough to know its size, then hand back the element. */
export function loadVideoElement(blob: Blob): Promise<HTMLVideoElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const video = document.createElement("video");
    video.preload = "metadata";
    video.muted = true;
    video.playsInline = true;
    video.onloadedmetadata = () => resolve(video);
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("The video could not be read."));
    };
    video.src = url;
  });
}

/** Draw a source onto a canvas no bigger than THUMBNAIL_SIZE, as a data URL. */
export function makeThumbnail(
  source: CanvasImageSource,
  width: number,
  height: number,
): string {
  const scale = Math.min(1, THUMBNAIL_SIZE / Math.max(width, height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext("2d");
  if (!context) return "";
  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  // JPEG, because a thumbnail of a photographic image is far smaller that way
  // and it is only ever shown at 400px.
  return canvas.toDataURL("image/jpeg", 0.72);
}

/* ------------------------------------------------------------------ *
 *  Creating documents
 * ------------------------------------------------------------------ */

/** Add one file from the user's computer to the library. */
export async function addFile(file: File): Promise<Doc> {
  if (isImageFile(file)) return addImageFile(file);
  if (isVideoFile(file)) return addVideoFile(file);
  throw new Error(`${file.name} is neither an image nor a video.`);
}

async function addImageFile(file: File): Promise<Doc> {
  const image = await loadImageElement(file);
  const doc: Doc = {
    id: newId(),
    name: file.name,
    type: "image",
    // The original blob, exactly as it came off the disk. We never re-encode
    // it: the export has to hand back the very same file.
    blob: file,
    width: image.naturalWidth,
    height: image.naturalHeight,
    tags: [],
    createdAt: Date.now(),
    thumbnail: makeThumbnail(image, image.naturalWidth, image.naturalHeight),
  };
  await db.documents.add(doc);
  return doc;
}

async function addVideoFile(file: File): Promise<Doc> {
  const video = await loadVideoElement(file);
  const thumbnail = await new Promise<string>((resolve) => {
    // Seek a little way in: frame zero of a microscope clip is often black.
    const seekTo = Math.min(0.2, (video.duration || 1) / 10);
    video.onseeked = () =>
      resolve(makeThumbnail(video, video.videoWidth, video.videoHeight));
    video.currentTime = seekTo;
  });

  const doc: Doc = {
    id: newId(),
    name: file.name,
    type: "video",
    blob: file,
    width: video.videoWidth,
    height: video.videoHeight,
    tags: [],
    createdAt: Date.now(),
    thumbnail,
  };
  URL.revokeObjectURL(video.src);
  await db.documents.add(doc);
  return doc;
}

/**
 * Save a frame grabbed from a video as a new image document.
 *
 * Decision 5: an extracted frame is an ordinary image from here on. It keeps
 * a link back to the video it came from, and nothing else about it is
 * special - the editor cannot tell the difference.
 */
export async function addExtractedFrame(options: {
  sourceVideo: Doc;
  blob: Blob;
  width: number;
  height: number;
  timeSec: number;
  thumbnail: string;
}): Promise<Doc> {
  const { sourceVideo, blob, width, height, timeSec, thumbnail } = options;
  const doc: Doc = {
    id: newId(),
    name: `${stripExtension(sourceVideo.name)} @ ${formatTimecode(timeSec)}.png`,
    type: "image",
    blob,
    width,
    height,
    // Inherit the video's tags, since the frame is of the same material.
    tags: [...sourceVideo.tags],
    sourceVideoId: sourceVideo.id,
    sourceTimeSec: timeSec,
    createdAt: Date.now(),
    thumbnail,
  };
  await db.documents.add(doc);
  return doc;
}

/* ------------------------------------------------------------------ *
 *  Changing and removing
 * ------------------------------------------------------------------ */

export async function renameDocument(id: string, name: string): Promise<void> {
  await db.documents.update(id, { name: name.trim() || "Untitled" });
}

export async function setDocumentTags(
  id: string,
  tags: string[],
): Promise<void> {
  // Trimmed, de-duplicated, order preserved.
  const cleaned = Array.from(
    new Set(tags.map((tag) => tag.trim()).filter(Boolean)),
  );
  await db.documents.update(id, { tags: cleaned });
}

/** Remove a document and every annotation that belongs to it. */
export async function deleteDocument(id: string): Promise<void> {
  await db.transaction("rw", db.documents, db.annotations, async () => {
    await db.annotations.where("documentId").equals(id).delete();
    await db.documents.delete(id);
  });
}

/* ------------------------------------------------------------------ *
 *  Annotations
 * ------------------------------------------------------------------ */

export async function loadAnnotations(
  documentId: string,
): Promise<Annotation[]> {
  const rows = await db.annotations
    .where("documentId")
    .equals(documentId)
    .toArray();
  return rows.sort((a, b) => a.number - b.number);
}

/**
 * Write a document's annotations.
 *
 * The editor holds the whole list in memory (see the snapshot undo stack), so
 * the simplest correct save is to replace the whole set in one transaction.
 * With at most a few hundred small rows this costs nothing, and it cannot
 * leave a half-applied state behind.
 */
export async function saveAnnotations(
  documentId: string,
  annotations: Annotation[],
): Promise<void> {
  await db.transaction("rw", db.annotations, async () => {
    await db.annotations.where("documentId").equals(documentId).delete();
    if (annotations.length > 0) await db.annotations.bulkAdd(annotations);
  });
}

/** How many annotations each document has, for the library cards. */
export async function countAnnotationsByDocument(): Promise<
  Record<string, number>
> {
  const counts: Record<string, number> = {};
  await db.annotations.each((annotation) => {
    counts[annotation.documentId] = (counts[annotation.documentId] ?? 0) + 1;
  });
  return counts;
}

/* ------------------------------------------------------------------ *
 *  Small helpers
 * ------------------------------------------------------------------ */

export function stripExtension(name: string): string {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? name.slice(0, dot) : name;
}

/** 83.4 seconds -> "01m23s". Safe to put in a file name. */
export function formatTimecode(seconds: number): string {
  const whole = Math.floor(seconds);
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  const centis = Math.round((seconds - whole) * 100);
  return `${String(minutes).padStart(2, "0")}m${String(rest).padStart(2, "0")}s${String(centis).padStart(2, "0")}`;
}

/** 83.4 seconds -> "1:23.4", for showing on screen. */
export function formatClock(seconds: number): string {
  if (!Number.isFinite(seconds)) return "0:00.0";
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  return `${minutes}:${rest.toFixed(1).padStart(4, "0")}`;
}
