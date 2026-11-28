# Yaakhté — Build Brief (v1, standalone annotation tool)

> Prompt used to start the build session. Reusable: paste into a fresh session to restart or hand off.

## Where

Create the app in `F:\dr.reshad\project.1\yakhte\`. Do not modify anything else in the parent folder.

**First, look at `F:\dr.reshad\project.1\یاخته.png`** — the client's own UI mockup, and the visual reference:
clean, light, card-based, blue/purple accent, left tool rail, right annotation panel. Take the look, not the
feature list — most of what it shows is out of scope here.

`git init` inside `yakhte/`, commit at the end of each phase.

## One-sentence scope

A person opens a microscope image or video in the browser, draws numbered coloured shapes on it, steps through
video frames and extracts one as an image, organises their files, and exports the original plus annotation JSON
plus a flattened PNG. No login, no server, no uploads.

## Stack — fixed

- Next.js 15 (App Router) + TypeScript
- Tailwind CSS + shadcn/ui
- `react-konva` / Konva.js for the canvas
- Dexie.js over IndexedDB for all persistence
- One central store for editor state; undo/redo state lives in exactly one place
- **No backend, no auth.** Client-side only; works with the network off after first load.

## Five decisions already made — keep them

**1. Geometry is stored in IMAGE PIXEL coordinates, never screen coordinates.**
A circle on a 4000x3000 image is `{cx: 1820, cy: 940, r: 60}` in that image's own pixel space. Convert to screen
only at render time. Reason: zoom, pan, window resize and a different screen tomorrow all make screen
coordinates drift. Most important rule in the codebase.

**2. Undo/redo is a snapshot stack, not a command stack.**
`past: Annotation[][]`, `present: Annotation[]`, `future: Annotation[][]`; cap past at 50.
Reason: ~15 lines instead of ~200, and far fewer edge cases at this scale.

**3. Saving produces three artifacts; the JSON is the source of truth.**
Original blob, annotations as JSON, flattened PNG generated on demand from `stage.toDataURL()`.
The PNG is derived output — annotations that exist only as pixels can never be edited, recoloured or exported.

**4. Every annotation carries an auto-incrementing display number** next to its shape, in addition to colour.
Reason: ~8% of men have a colour vision deficiency, and colour dies in greyscale. Numbers stay stable on delete.

**5. A frame extracted from a video becomes a new image Document** (`sourceVideoId`, `sourceTimeSec`) and is
then handled by the same code path as any image. No separate video-annotation mode.

## Data model (Dexie)

```ts
Document {
  id: string
  name: string
  type: 'image' | 'video'
  blob: Blob
  width: number
  height: number
  tags: string[]
  sourceVideoId?: string
  sourceTimeSec?: number
  createdAt: number
}

Annotation {
  id: string
  documentId: string
  number: number          // display number, stable
  shape: 'circle' | 'rect' | 'arrow' | 'freehand' | 'text'
  geometry: object        // image-pixel space
  color: string
  strokeWidth: number
  text?: string
  note?: string
  createdAt: number
}
```

Keep colour assignment in one module, so it can later derive from a label instead of being picked by hand.

## Build order

**Phase A — the risk, first and alone.** Konva renders a loaded image, fit-to-view, wheel zoom, pan, draw one
circle, undo/redo. If Konva fights you here, stop and report it.

**Phase B — the editor.** Rectangle, arrow, freehand, text. Select / move / resize / delete. Colour picker,
stroke width, display numbers. Right-hand panel listing every annotation, clickable to select, deletable.

**Phase C — files.** Dexie persistence surviving reload. File browser with thumbnails, rename, delete.
**Flat list plus tags — NOT nested folders** (deliberately dropped from v1). Search by name and tag.

**Phase D — video.** Load, play/pause, step one frame with arrow keys (`currentTime ± 1/fps`, fps estimated via
`requestVideoFrameCallback` deltas). "Extract this frame" via `ctx.drawImage(videoEl, 0, 0, w, h)` saved as a new
image Document. Frame stepping is approximate — that is accepted.

**Phase E — export and backup.** Download original / JSON / flattened PNG. "Back up everything" to ZIP and
"Restore". A permanent notice that data lives only in this browser.

## Explicitly out of scope

Login or accounts - medical vocabulary, labels or autocomplete - AI suggestions - projects or multi-user -
roles and permissions - share links - real-time collaboration - server sync - nested folders - micron scale bar
or measurement - mobile camera capture.

## UI language

English, matching the mockup. Every user-facing string in a single module so Persian/RTL can be added later.

## Quality bar

- Chrome desktop with a mouse is the target; touch is a bonus.
- Test with a ~4000x3000 image — pan and zoom must stay smooth.
- Reload after every phase and confirm nothing is lost.
- No console errors or warnings.

## Constraints from the wider project

Hosted in Iran with intermittent international connectivity: bundle everything, self-host fonts, no CDN script
tags, no external API calls at runtime.
