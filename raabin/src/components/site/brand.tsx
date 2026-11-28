"use client";

import { cn } from "@/lib/utils";

/**
 * The Raabin mark.
 *
 * A sibling of the Yaakhté mark - the same three overlapping cells in the
 * same violet - rotated and given a focused ring, so the two products read
 * as one family without being the same logo.
 */
export function RaabinMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <circle cx="12.5" cy="12" r="7.5" fill="oklch(0.53 0.21 272)" />
      <circle
        cx="21.5"
        cy="15.5"
        r="5.5"
        fill="oklch(0.62 0.17 275)"
        opacity="0.75"
      />
      <circle
        cx="15"
        cy="22.5"
        r="6"
        fill="oklch(0.57 0.19 290)"
        opacity="0.55"
      />
      <circle
        cx="12.5"
        cy="12"
        r="10.5"
        fill="none"
        stroke="oklch(0.53 0.21 272)"
        strokeWidth="1.25"
        opacity="0.35"
      />
    </svg>
  );
}

/** The Yaakhté mark, exactly as the tool draws it. */
export function YakhteMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      className={cn("size-7", className)}
      aria-hidden="true"
    >
      <circle cx="11" cy="11" r="7" fill="oklch(0.53 0.21 272)" />
      <circle cx="21" cy="14" r="5" fill="oklch(0.62 0.17 275)" opacity="0.75" />
      <circle cx="15" cy="22" r="6" fill="oklch(0.57 0.19 290)" opacity="0.6" />
    </svg>
  );
}

/**
 * Stand-in for a microscope plate.
 *
 * Drawn with CSS gradients rather than shipped as an image: the demo has to
 * build and run with no network, and a folder of stock micrographs is both
 * heavy and not ours to redistribute. Real plates replace `.smear` when the
 * client provides them.
 */
const SMEAR_SHIFTS = [
  "0% 0%",
  "28% 18%",
  "62% 8%",
  "12% 64%",
  "74% 48%",
  "40% 78%",
];

const PLATES = [
  "raabin-wbc",
  "raabin-wbc-segmentation",
  "raabin-leukemia",
  "bone-marrow-aspirate",
  "paediatric-peripheral-smear",
  "lymph-node-tissue-sections",
  "platelet-morphology",
  "field-smartphone-wbc",
];

export function plateSrc(id: string): string {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
  const name = PLATES.includes(id) ? id : PLATES[Math.abs(hash(id)) % PLATES.length];
  return `${base}/plates/${name}.webp`;
}

function hash(value: string): number {
  return [...value].reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

export function SmearThumb({
  tint,
  className,
  variant = 0,
  plateId,
}: {
  tint: string;
  className?: string;
  /** Shifts the stand-in plate so neighbouring thumbs are not identical. */
  variant?: number;
  /** Dataset id. When set, a sample micrograph is shown instead of the gradient. */
  plateId?: string;
}) {
  if (plateId) {
    return (
      // Sample plates are local files. next/image cannot optimise a static export.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={plateSrc(plateId)}
        alt=""
        className={cn("object-cover", className)}
      />
    );
  }
  return (
    <div
      className={cn("smear relative overflow-hidden", className)}
      style={{
        backgroundPosition: SMEAR_SHIFTS[Math.abs(variant) % SMEAR_SHIFTS.length],
        backgroundSize: "165% 165%",
      }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0 opacity-45 mix-blend-multiply"
        style={{
          background: `radial-gradient(circle at 30% 35%, ${tint} 0 14%, transparent 15%),
                       radial-gradient(circle at 70% 65%, ${tint} 0 10%, transparent 11%)`,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-white/35 to-transparent" />
    </div>
  );
}

/** Initials avatar. No photographs of invented people anywhere on the site. */
export function Avatar({
  initials,
  tint,
  className,
}: {
  initials: string;
  tint: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex size-8 shrink-0 items-center justify-center rounded-full text-xs font-semibold text-white",
        className,
      )}
      style={{ backgroundColor: `color-mix(in oklch, ${tint} 62%, black)` }}
      aria-hidden="true"
    >
      {initials}
    </span>
  );
}
