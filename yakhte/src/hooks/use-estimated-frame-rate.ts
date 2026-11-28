"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Works out roughly how many frames a second a video runs at.
 *
 * The browser does not tell us. There is no API for "go to frame 37" and no
 * API for "how many frames are there" - HTML video only knows about time in
 * seconds. What we do have is requestVideoFrameCallback, which fires once
 * per presented frame and reports how far into the video that frame was.
 * Watch a few of those go by and the frame rate falls out:
 *
 *     fps = frames presented / seconds of video they covered
 *
 * It only measures while the video is actually playing, so until the user
 * presses play we assume a common rate. That is why frame stepping in this
 * tool is described as approximate.
 */

/** Used before a measurement is available. */
export const ASSUMED_FPS = 30;

/** Rates real footage is actually shot at. */
const COMMON_RATES = [23.976, 24, 25, 29.97, 30, 48, 50, 59.94, 60];

export function useEstimatedFrameRate(
  videoRef: RefObject<HTMLVideoElement | null>,
  /** Flip to true once the element exists, so the effect runs then. */
  ready: boolean,
): { fps: number; measured: boolean } {
  const [measured, setMeasured] = useState<number | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!ready || !video || !("requestVideoFrameCallback" in video)) return;

    let cancelled = false;
    let handle = 0;
    let first: { mediaTime: number; presentedFrames: number } | null = null;

    function onFrame(_now: number, metadata: VideoFrameCallbackMetadata) {
      if (cancelled || !video) return;

      if (!first) {
        first = {
          mediaTime: metadata.mediaTime,
          presentedFrames: metadata.presentedFrames,
        };
      } else {
        const elapsed = metadata.mediaTime - first.mediaTime;
        const frames = metadata.presentedFrames - first.presentedFrames;
        // Wait for a decent sample: two frames a few milliseconds apart
        // would give a wild answer.
        if (elapsed > 0.4 && frames > 4) {
          setMeasured(snapToCommonRate(frames / elapsed));
        }
      }

      handle = video.requestVideoFrameCallback(onFrame);
    }

    handle = video.requestVideoFrameCallback(onFrame);
    return () => {
      cancelled = true;
      video.cancelVideoFrameCallback?.(handle);
    };
  }, [videoRef, ready]);

  return { fps: measured ?? ASSUMED_FPS, measured: measured !== null };
}

/** 29.94 measured is almost certainly 29.97 shot; say so. */
function snapToCommonRate(raw: number): number {
  if (!Number.isFinite(raw) || raw <= 0) return ASSUMED_FPS;
  const nearest = COMMON_RATES.reduce((best, rate) =>
    Math.abs(rate - raw) < Math.abs(best - raw) ? rate : best,
  );
  return Math.abs(nearest - raw) / nearest < 0.05 ? nearest : raw;
}
