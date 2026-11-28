# Yaakhté — یاخته

A browser-only annotation tool for medical and biological images.

Open a microscope image or video, draw numbered coloured shapes on it, step
through video frames and pull one out as an image, organise your files, and
export the original plus the annotations plus a flattened picture.

**There is no server.** No login, no accounts, no uploads. Everything runs in
the browser and is stored in that browser, on that computer. After the first
load it works with the network switched off.

---

## Running it

```bash
npm install
npm run dev     # http://localhost:3000
```

```bash
npm run build   # static export in out/ (next start is not used)
```

The published copy lives at https://roozban.github.io/robbin/yakhte/. See the repository README for the GitHub Pages setup. Local `npm run dev` stays at `/`. The Pages build sets `NEXT_PUBLIC_BASE_PATH=/robbin/yakhte`.

Target browser: desktop Chrome with a mouse.

### A big test image

There is no sample image in the repository (a 4000×3000 PNG is 17 MB). The
script generates a synthetic blood smear instead — no download needed:

```bash
node scripts/make-sample-image.mjs 4000 3000 sample.png
```

Then drag it onto the library page.

---

## How it is put together

```
src/
  app/
    page.tsx                 the library
    editor/page.tsx          the editor (`?id=`, so a static host can refresh it)
  components/
    app-shell.tsx            left rail + the storage notice
    editor/                  canvas, tools, panels, video
    library/                 file grid, dialogs, backup
    ui/                      shadcn/ui components
  hooks/
    use-annotation-autosave  writes the editor's state to the database
    use-estimated-frame-rate measures a video's fps
  lib/
    db.ts                    Dexie schema (the only place IndexedDB is set up)
    documents.ts             create / change / delete files and annotations
    geometry.ts              the coordinate system - read this one first
    colors.ts                every annotation colour comes from here
    strings.ts               every user-facing string
    export.ts                the three export artifacts
    backup.ts                the whole library to and from a ZIP
    tools.ts                 the tool list and its shortcuts
  store/
    editor-store.ts          editor state and undo/redo, in one place
```

### The five decisions this code is built on

**1. Geometry is stored in image pixel coordinates, never screen
coordinates.** A circle on a 4000×3000 image is stored as
`{cx: 1820, cy: 940, r: 60}` in that image's own pixel space, and converted
to screen only at draw time by the Konva stage transform. Screen coordinates
depend on zoom, pan, window size and monitor; every one of those changes
constantly, and annotations stored that way drift. The conversion lives in
one place: `src/lib/geometry.ts`.

**2. Undo/redo is a snapshot stack, not a command stack.** Three arrays in
`src/store/editor-store.ts`: `past`, `present`, `future`, capped at 50. With
a few hundred small objects per document the memory cost is nothing, and it
is fifteen lines instead of two hundred, with far fewer edge cases than
inverting commands.

**3. Saving produces three artifacts, and the JSON is the source of truth.**
The original file untouched, the annotations as JSON, and a flattened PNG
generated on demand. The PNG is derived output — annotations that exist only
as pixels can never be edited, recoloured, counted or exported again.

**4. Every annotation carries an auto-incrementing display number** drawn
next to the shape as well as its colour, because roughly 8% of men have a
colour vision deficiency and colour dies in greyscale print. The number is
what lets someone say "look at #3". Numbers never change: deleting #2 leaves
#1 and #3 where they were.

**5. A frame extracted from a video becomes a new image document** carrying
`sourceVideoId` and `sourceTimeSec`, and is then handled by exactly the same
code as any uploaded image. There is no separate "annotate a video" mode.

### Other things worth knowing

- **Files are a flat list with tags, not folders.** A file can carry several
  tags; it could only live in one folder. Nested folders were considered and
  dropped.
- **Stroke widths and font sizes are in image pixels too**, so sensible
  defaults depend on the size of the image — see `annotationUnit()`.
- **The font is in the repository** and served by the app. Nothing calls out
  to Google Fonts, at build time or at run time.
- **There is no Save button.** Changes are written to IndexedDB a moment
  after they happen, and again when the editor closes.

---

## Keyboard

| Key | Action |
| --- | --- |
| `V` | Select |
| `H` | Pan (or hold Space with any tool, or drag with the middle button) |
| `C` `R` `A` `P` `T` | Circle, Rectangle, Arrow, Pencil (freehand), Text |
| `Ctrl` + `Z` / `Ctrl` + `Shift` + `Z` | Undo / redo |
| `Delete` | Delete the selected annotation |
| `Esc` | Deselect |
| Wheel | Zoom, anchored at the pointer |
| `←` `→` (video) | Step one frame |
| `Space` (video) | Play / pause |

---

## Backing up

Your work lives in this browser only. Clearing site data, using a private
window, or moving to another computer loses it. **Backup → Back up
everything** writes one ZIP holding every file, its annotations and a
manifest; **Restore** reads one back in. Restoring the same archive twice
leaves one copy, not two.

---

## Not in this version

Login and accounts · medical vocabulary and label autocomplete · AI
suggestions · projects and multi-user · roles and permissions · share links ·
real-time collaboration · server sync · nested folders · scale bars and
measurement · mobile camera capture.
