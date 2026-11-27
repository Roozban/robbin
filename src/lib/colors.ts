/**
 * Every annotation colour in the app comes from here.
 *
 * It lives in one module on purpose: a later version is meant to derive the
 * colour from a medical label ("Lymphocyte" is always blue) instead of letting
 * the user pick one. When that day comes, only this file changes.
 */

export interface PaletteEntry {
  /** Stable key, so a colour can later be looked up by name. */
  name: string;
  hex: string;
}

/**
 * Chosen to stay distinguishable for the common colour vision deficiencies and
 * to stay visible on the pink/purple of a stained smear. Colour is never the
 * only signal though - every annotation also carries a display number.
 */
export const ANNOTATION_PALETTE: PaletteEntry[] = [
  { name: "blue", hex: "#2563EB" },
  { name: "orange", hex: "#EA580C" },
  { name: "green", hex: "#059669" },
  { name: "magenta", hex: "#DB2777" },
  { name: "violet", hex: "#7C3AED" },
  { name: "amber", hex: "#CA8A04" },
  { name: "cyan", hex: "#0891B2" },
  { name: "red", hex: "#DC2626" },
];

export const DEFAULT_ANNOTATION_COLOR = ANNOTATION_PALETTE[0].hex;

/**
 * The colour a new annotation gets. Today: walk the palette so consecutive
 * shapes look different. Tomorrow: look the label up instead.
 */
export function colorForNewAnnotation(existingCount: number): string {
  return ANNOTATION_PALETTE[existingCount % ANNOTATION_PALETTE.length].hex;
}

/** Readable text colour (black or white) to sit on top of a palette colour. */
export function contrastingTextColor(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  // Standard relative luminance approximation.
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#111827" : "#FFFFFF";
}
