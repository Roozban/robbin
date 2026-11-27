import JSZip from "jszip";

import { db } from "./db";
import { buildAnnotationFile } from "./export";
import type { Annotation, Doc } from "./types";

/**
 * Backup and restore: the whole library in one ZIP.
 *
 * This is the answer to the one real weakness of a browser-only tool. The
 * data lives in IndexedDB, which the user can wipe by clearing site data,
 * and which does not follow them to another computer. A ZIP they can put on
 * a drive does.
 *
 * The archive is deliberately readable without this app:
 *
 *   manifest.json             what is in here, and the metadata
 *   files/<id>__<name>        the original files, untouched
 *   annotations/<id>.json     the same JSON the single-file export writes
 */

const MANIFEST_NAME = "manifest.json";
const BACKUP_FORMAT = "yaakhte-backup";
const BACKUP_VERSION = 1;

interface ManifestEntry {
  id: string;
  name: string;
  type: "image" | "video";
  width: number;
  height: number;
  tags: string[];
  sourceVideoId?: string;
  sourceTimeSec?: number;
  createdAt: number;
  thumbnail?: string;
  /** Path of the original file inside the archive. */
  file: string;
  /** Path of the annotation JSON inside the archive, when there is any. */
  annotations?: string;
}

interface Manifest {
  format: typeof BACKUP_FORMAT;
  version: number;
  exportedAt: string;
  documents: ManifestEntry[];
}

/** Keep the archive paths tame whatever the file was called. */
function safeName(name: string): string {
  return name.replace(/[^\w.\-() ]+/g, "_");
}

export async function createBackupZip(): Promise<Blob> {
  const zip = new JSZip();
  const documents = await db.documents.toArray();
  const entries: ManifestEntry[] = [];

  for (const doc of documents) {
    const filePath = `files/${doc.id}__${safeName(doc.name)}`;
    zip.file(filePath, doc.blob);

    const annotations = await db.annotations
      .where("documentId")
      .equals(doc.id)
      .toArray();

    let annotationPath: string | undefined;
    if (annotations.length > 0) {
      annotationPath = `annotations/${doc.id}.json`;
      zip.file(
        annotationPath,
        JSON.stringify(buildAnnotationFile(doc, annotations), null, 2),
      );
    }

    entries.push({
      id: doc.id,
      name: doc.name,
      type: doc.type,
      width: doc.width,
      height: doc.height,
      tags: doc.tags,
      sourceVideoId: doc.sourceVideoId,
      sourceTimeSec: doc.sourceTimeSec,
      createdAt: doc.createdAt,
      thumbnail: doc.thumbnail,
      file: filePath,
      annotations: annotationPath,
    });
  }

  const manifest: Manifest = {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    documents: entries,
  };
  zip.file(MANIFEST_NAME, JSON.stringify(manifest, null, 2));

  // STORE, not DEFLATE: the contents are already-compressed PNG, JPEG and
  // video. Deflating them again costs a lot of time and saves nothing.
  return zip.generateAsync({ type: "blob", compression: "STORE" });
}

export function backupFileName(): string {
  const stamp = new Date().toISOString().slice(0, 10);
  return `yaakhte-backup-${stamp}.zip`;
}

/**
 * Read a backup back in.
 *
 * Documents keep their original ids and are written with put(), so
 * restoring the same archive twice leaves one copy rather than two, and a
 * frame extracted from a video still points at that video.
 */
export async function restoreBackupZip(file: File | Blob): Promise<number> {
  const zip = await JSZip.loadAsync(file);
  const manifestFile = zip.file(MANIFEST_NAME);
  if (!manifestFile) {
    throw new Error("No manifest.json in that archive.");
  }

  const manifest = JSON.parse(await manifestFile.async("string")) as Manifest;
  if (manifest.format !== BACKUP_FORMAT) {
    throw new Error("That archive was not made by Yaakhté.");
  }

  let restored = 0;

  for (const entry of manifest.documents) {
    const stored = zip.file(entry.file);
    if (!stored) continue;

    const doc: Doc = {
      id: entry.id,
      name: entry.name,
      type: entry.type,
      blob: await stored.async("blob"),
      width: entry.width,
      height: entry.height,
      tags: entry.tags ?? [],
      sourceVideoId: entry.sourceVideoId,
      sourceTimeSec: entry.sourceTimeSec,
      createdAt: entry.createdAt,
      thumbnail: entry.thumbnail,
    };

    let annotations: Annotation[] = [];
    if (entry.annotations) {
      const annotationFile = zip.file(entry.annotations);
      if (annotationFile) {
        const parsed = JSON.parse(await annotationFile.async("string")) as {
          annotations?: Annotation[];
        };
        annotations = parsed.annotations ?? [];
      }
    }

    await db.transaction("rw", db.documents, db.annotations, async () => {
      await db.documents.put(doc);
      await db.annotations.where("documentId").equals(doc.id).delete();
      if (annotations.length > 0) await db.annotations.bulkPut(annotations);
    });

    restored += 1;
  }

  return restored;
}
