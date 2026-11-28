"use client";

import { useLiveQuery } from "dexie-react-hooks";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  Scissors,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { BackLink } from "@/components/editor/back-link";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useEstimatedFrameRate } from "@/hooks/use-estimated-frame-rate";
import { db } from "@/lib/db";
import { editorPath } from "@/lib/routes";
import { addExtractedFrame, formatClock, makeThumbnail } from "@/lib/documents";
import { strings } from "@/lib/strings";
import type { Doc } from "@/lib/types";

/**
 * A video is not annotated directly (decision 5). You find the moment you
 * want, extract that frame as a new image, and that image is then handled by
 * exactly the same editor as any other file.
 */
export function VideoWorkspace({ doc }: { doc: Doc }) {
  const router = useRouter();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  // The ref alone cannot tell React that the element has appeared, and the
  // effects below need to run when it does. Hence a small flag beside it.
  const [isVideoMounted, setVideoMounted] = useState(false);

  const [isPlaying, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isExtracting, setExtracting] = useState(false);

  const { fps, measured } = useEstimatedFrameRate(videoRef, isVideoMounted);

  // Frames already pulled out of this video, so they stay one click away.
  const extractedFrames = useLiveQuery(
    () => db.documents.where("sourceVideoId").equals(doc.id).toArray(),
    [doc.id],
  );

  const attachVideo = useCallback((node: HTMLVideoElement | null) => {
    videoRef.current = node;
    setVideoMounted(node !== null);
  }, []);

  // Point the element at the stored blob, and hand the URL back afterwards.
  // Setting src through the DOM rather than through JSX keeps the create and
  // the revoke in one place.
  useEffect(() => {
    const video = videoRef.current;
    if (!isVideoMounted || !video) return;

    const url = URL.createObjectURL(doc.blob);
    video.src = url;
    return () => {
      video.removeAttribute("src");
      video.load();
      URL.revokeObjectURL(url);
    };
  }, [isVideoMounted, doc.blob]);

  const togglePlay = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play();
    else video.pause();
  }, []);

  /**
   * Step one frame.
   *
   * There is no frame-accurate seek in HTML video, so this moves the clock
   * by one frame's worth of time at the measured rate. On constant frame
   * rate footage that lands on the next frame; on variable frame rate
   * footage it can land on the same frame or skip one. The UI says so.
   */
  const stepFrame = useCallback(
    (direction: 1 | -1) => {
      const video = videoRef.current;
      if (!video) return;
      video.pause();
      const next = video.currentTime + direction / fps;
      video.currentTime = Math.min(Math.max(next, 0), video.duration || next);
    },
    [fps],
  );

  // Arrow keys step, space plays and pauses.
  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (target && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(target.tagName)) {
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        stepFrame(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepFrame(-1);
      } else if (event.code === "Space") {
        event.preventDefault();
        togglePlay();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [stepFrame, togglePlay]);

  async function extractCurrentFrame() {
    const video = videoRef.current;
    if (!video) return;

    setExtracting(true);
    try {
      // Draw the frame that is on screen right now, at the video's own pixel
      // size - never at the size it happens to be displayed on this monitor.
      const canvas = document.createElement("canvas");
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext("2d");
      if (!context) throw new Error(strings.common.error);
      context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);

      // PNG, not JPEG: this becomes the original file of a new document and
      // gets annotated, so it must not carry compression artefacts.
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/png"),
      );
      if (!blob) throw new Error(strings.common.error);

      const created = await addExtractedFrame({
        sourceVideo: doc,
        blob,
        width: video.videoWidth,
        height: video.videoHeight,
        timeSec: video.currentTime,
        thumbnail: makeThumbnail(canvas, canvas.width, canvas.height),
      });

      toast.success(strings.video.extracted, {
        action: {
          label: strings.video.openExtracted,
          onClick: () => router.push(editorPath(created.id)),
        },
      });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : strings.common.error);
    } finally {
      setExtracting(false);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <header className="border-border bg-card flex items-center gap-3 border-b px-5 py-2.5">
        <BackLink />
        <span className="truncate text-sm font-semibold">{doc.name}</span>
        <span className="text-muted-foreground shrink-0 text-xs tabular-nums">
          {doc.width} &times; {doc.height}
        </span>
      </header>

      <div className="canvas-field flex min-h-0 flex-1 items-center justify-center p-6">
        <video
          ref={attachVideo}
          className="max-h-full max-w-full rounded-lg bg-black shadow-sm"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={(event) =>
            setCurrentTime(event.currentTarget.currentTime)
          }
          onSeeked={(event) => setCurrentTime(event.currentTarget.currentTime)}
          onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
          onClick={togglePlay}
        />
      </div>

      <div className="border-border bg-card space-y-3 border-t px-5 py-3">
        <div className="flex items-center gap-3">
          <Button
            size="icon"
            variant="outline"
            onClick={togglePlay}
            aria-label={isPlaying ? strings.video.pause : strings.video.play}
          >
            {isPlaying ? (
              <Pause className="size-4" />
            ) : (
              <Play className="size-4" />
            )}
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={() => stepFrame(-1)}
            aria-label={strings.video.prevFrame}
          >
            <ChevronLeft className="size-4" />
          </Button>
          <Button
            size="icon"
            variant="outline"
            onClick={() => stepFrame(1)}
            aria-label={strings.video.nextFrame}
          >
            <ChevronRight className="size-4" />
          </Button>

          <span className="text-muted-foreground w-28 shrink-0 text-xs tabular-nums">
            {formatClock(currentTime)} / {formatClock(duration)}
          </span>

          <Slider
            className="min-w-0 flex-1"
            min={0}
            max={Math.max(duration, 0.1)}
            step={1 / fps}
            value={[Math.min(currentTime, duration || 0)]}
            onValueChange={([next]) => {
              const video = videoRef.current;
              if (!video) return;
              video.pause();
              video.currentTime = next;
            }}
          />

          <Button
            onClick={() => void extractCurrentFrame()}
            disabled={isExtracting}
            className="shrink-0"
          >
            <Scissors className="size-4" />
            {isExtracting
              ? strings.video.extracting
              : strings.video.extractFrame}
          </Button>
        </div>

        <p className="text-muted-foreground flex items-start gap-1.5 text-xs">
          <Info className="mt-px size-3.5 shrink-0" />
          <span>
            {strings.video.frameHint}{" "}
            <span className="tabular-nums">
              {strings.video.estimatedFps(fps)}
              {!measured && strings.video.assumedFps}
            </span>
          </span>
        </p>

        {extractedFrames && extractedFrames.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pt-1">
            {extractedFrames
              .slice()
              .sort((a, b) => (a.sourceTimeSec ?? 0) - (b.sourceTimeSec ?? 0))
              .map((frame) => (
                <Link
                  key={frame.id}
                  href={editorPath(frame.id)}
                  className="border-border hover:border-primary shrink-0 overflow-hidden rounded-md border"
                  title={frame.name}
                >
                  {frame.thumbnail && (
                    // A stored data URL, so next/image would only get in
                    // the way.
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={frame.thumbnail} alt="" className="h-12 w-auto" />
                  )}
                  <span className="text-muted-foreground block px-1 pb-0.5 text-center text-[10px] tabular-nums">
                    {formatClock(frame.sourceTimeSec ?? 0)}
                  </span>
                </Link>
              ))}
          </div>
        )}
      </div>
    </div>
  );
}
