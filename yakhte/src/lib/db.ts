import Dexie, { type Table } from "dexie";

import type { Annotation, Doc } from "./types";

/**
 * The whole database. There is no server: everything the user opens lives in
 * IndexedDB, in this browser, on this computer.
 *
 * Two tables, mirroring the two things we store:
 *   documents   - the original file blob plus its metadata
 *   annotations - the shapes drawn on it, in image-pixel coordinates
 *
 * The annotations are the record. The flattened PNG produced on export is
 * derived output and is never stored here, because pixels cannot be edited,
 * recoloured or counted again.
 */
class YaakhteDatabase extends Dexie {
  documents!: Table<Doc, string>;
  annotations!: Table<Annotation, string>;

  constructor() {
    super("yaakhte");

    // "*tags" is a multi-entry index: it indexes each tag in the array
    // separately, which is what makes filtering by tag fast.
    this.version(1).stores({
      documents: "id, name, type, createdAt, sourceVideoId, *tags",
      annotations: "id, documentId, number",
    });
  }
}

export const db = new YaakhteDatabase();

/** New identifier for a document or an annotation. */
export function newId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
