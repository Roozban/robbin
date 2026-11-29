/**
 * Every user-facing string in the app lives here.
 *
 * Why: the client wants a Persian (RTL) version later. Keeping the strings in
 * one place means that becomes "add a second object and a language switch"
 * instead of "search 40 components for English text".
 *
 * Rule for this codebase: no literal English text inside a component. Import
 * it from here.
 */

export const en = {
  app: {
    name: "Yakhte",
    tagline: "Annotate medical and biological images.",
  },

  shell: {
    back: "Raabin",
    signIn: "Sign in",
    signOut: "Sign out",
    language: "Language",
  },

  nav: {
    library: "Library",
    editor: "Editor",
    about: "About",
  },

  library: {
    title: "My Images",
    subtitle: "Everything you open stays in this browser.",
    empty: "No files yet.",
    emptyHint: "Add an image or a video to start annotating.",
    addFiles: "Add files",
    addFilesHint: "Images and videos, straight from your computer.",
    dropHere: "Drop files here",
    search: "Search by name or tag",
    noResults: "Nothing matched your search.",
    allTags: "All tags",
    clearFilter: "Clear filter",
    open: "Open",
    rename: "Rename",
    renameTitle: "Rename file",
    renamePlaceholder: "File name",
    delete: "Delete",
    deleteTitle: "Delete this file?",
    deleteBody:
      "The file and all of its annotations will be removed from this browser. This cannot be undone.",
    tags: "Tags",
    tagsPlaceholder: "Add a tag and press Enter",
    editTags: "Edit tags",
    annotationCount: (n: number) =>
      n === 1 ? "1 annotation" : `${n} annotations`,
    extractedFrom: "Frame from a video",
    video: "Video",
    sortNewest: "Newest first",
    sortName: "Name",
    fileCount: (n: number) => (n === 1 ? "1 file" : `${n} files`),
    added: (n: number) =>
      n === 1 ? "1 file added." : `${n} files added.`,
  },

  editor: {
    back: "Library",
    loading: "Loading...",
    notFound: "That file is not in this browser.",
    notFoundHint: "It may have been deleted, or opened in another browser.",
    annotations: "Annotations",
    noAnnotations: "No annotations yet.",
    noAnnotationsHint: "Pick a tool on the left and draw on the image.",
    details: "Details",
    note: "Note",
    label: "Class",
    notePlaceholder: "Add a note...",
    textPlaceholder: "Type a label...",
    selectToEdit: "Select an annotation to edit it.",
    color: "Colour",
    strokeWidth: "Stroke width",
    deleteAnnotation: "Delete annotation",
    imageSize: "Image size",
    zoomToFit: "Fit to view",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    resetZoom: "100%",
    saved: "Saved",
    saving: "Saving...",
  },

  tools: {
    select: "Select",
    pan: "Pan",
    circle: "Circle",
    rect: "Rectangle",
    arrow: "Arrow",
    freehand: "Freehand",
    text: "Text",
    undo: "Undo",
    redo: "Redo",
    deleteSelected: "Delete selected",
  },

  shapes: {
    circle: "Circle",
    rect: "Rectangle",
    arrow: "Arrow",
    freehand: "Freehand",
    text: "Text",
  },

  video: {
    play: "Play",
    pause: "Pause",
    prevFrame: "Previous frame",
    nextFrame: "Next frame",
    extractFrame: "Extract this frame",
    extracting: "Extracting...",
    extracted: "Frame saved as a new image.",
    openExtracted: "Open it",
    frameHint:
      "Frame stepping is approximate - the browser gives no exact frame index, so steps use the measured frame rate.",
    estimatedFps: (fps: number) => `~${fps.toFixed(2)} fps`,
    assumedFps: " (assumed until you press play)",
    time: "Time",
    cannotAnnotateVideo:
      "Videos are not annotated directly. Extract a frame, then annotate that image.",
    goToSourceVideo: "Go to the source video",
  },

  exportPanel: {
    title: "Export",
    original: "Original file",
    originalHint: "Exactly the file you opened, untouched.",
    json: "Annotations (JSON)",
    jsonHint: "The real record: shapes in image pixels, colour, number, note.",
    png: "Flattened PNG",
    pngHint: "The image with the shapes burned in. Good for slides and print.",
    exportAll: "Export all three",
    download: "Download",
  },

  backup: {
    title: "Backup",
    backupAll: "Back up everything",
    backupHint: "One ZIP with every file, its annotations and a manifest.",
    restore: "Restore from backup",
    restoreHint: "Adds the files from a backup ZIP to this browser.",
    working: "Working...",
    done: (n: number) => `Restored ${n} file${n === 1 ? "" : "s"}.`,
    failed: "That file could not be read as a Yakhte backup.",
  },

  storageNotice: {
    short: "Data is stored in this browser only.",
    long:
      "Your files and annotations live in this browser on this computer. Nothing is uploaded anywhere. Clearing site data, using private browsing, or switching browser or computer will lose them. Use Backup regularly.",
    learnMore: "What does that mean?",
  },

  common: {
    cancel: "Cancel",
    save: "Save",
    close: "Close",
    confirm: "Confirm",
    remove: "Remove",
    yes: "Yes",
    no: "No",
    ok: "OK",
    error: "Something went wrong.",
  },
} as const;

type Stringify<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends (...args: infer P) => unknown
      ? (...args: P) => string
      : Stringify<T[K]>;
};

export type Dictionary = Stringify<typeof en>;

/** English fallback for module scope (metadata, the canvas loading shell). */
export const strings = en;
