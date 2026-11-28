"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import { RequestReviewDialog } from "@/components/review/request-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatNumber, formatPercent } from "@/lib/shared-format";
import { useStrings } from "@/lib/i18n";
import { className, useReviewLang } from "@/lib/review-i18n";
import {
  IMAGE_HEIGHT,
  IMAGE_WIDTH,
  REVIEW_CLASSES,
  SAMPLE_REQUEST_ID,
  buildCoco,
  consensusFor,
  decide,
  ensureReviewSeed,
  ensureSampleDocument,
  paintSmear,
  personById,
  readDemoResearcher,
  readReviews,
  reviewVersion,
  roleOf,
  submitReviewer,
  subscribeReviews,
  summaryOf,
  type Confidence,
  type ReviewRequest,
  type ReviewVote,
  type Verdict,
} from "@/lib/review-model";

export function ReviewScreen({ requestId }: { requestId: string }) {
  const { lang, t } = useReviewLang();
  const app = useStrings();
  useSyncExternalStore(subscribeReviews, reviewVersion, () => 0);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    ensureReviewSeed();
    void ensureSampleDocument().finally(() => setReady(true));
  }, []);
  const state = readReviews();
  const request = state.requests.find((item) => item.id === requestId) ?? state.requests.find((item) => item.id === SAMPLE_REQUEST_ID);
  const session = readDemoResearcher();
  const reviewerId = session?.researcherId ?? "b-nikfar";
  const owner = request ? reviewerId === request.ownerId : false;

  if (!request) {
    return <p className="p-6 text-sm">{ready ? t.browser : ""}</p>;
  }

  return (
    <div dir={lang === "fa" ? "rtl" : "ltr"} className="bg-background min-h-full">
      <header className="border-border flex items-center gap-3 border-b px-4 py-3">
        <Link href="/" className="text-sm font-semibold">{app.app.name}</Link>
        <h1 className="truncate text-sm">{request.title[lang]}</h1>
        <span className="bg-muted rounded-full px-2 py-0.5 text-xs">{request.status === "open" ? t.open : t.closed}</span>
      </header>
      <p className="text-muted-foreground px-4 pt-3 text-xs">{t.browser} {t.private}</p>
      {owner ? <Consensus request={request} /> : <ReviewerForm request={request} reviewerId={reviewerId} />}
    </div>
  );
}

function Stage({
  request,
  draw,
  onDraw,
}: {
  request: ReviewRequest;
  draw: boolean;
  onDraw?: (circle: { cx: number; cy: number; r: number }) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const start = useRef<{ x: number; y: number } | null>(null);
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
  const samplePhoto = request.documentId === "sample-smear" ? `${base}/neonate.jpg` : "";
  const [photo, setPhoto] = useState(samplePhoto);
  useEffect(() => {
    if (canvasRef.current && !photo) paintSmear(canvasRef.current);
  }, [photo]);
  useEffect(() => {
    let url = "";
    let cancelled = false;
    void import("@/lib/db").then(({ db }) => db.documents.get(request.documentId)).then((doc) => {
      if (cancelled || !doc) return;
      url = URL.createObjectURL(doc.blob);
      setPhoto(url);
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [request.documentId]);

  function point(event: React.PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * IMAGE_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * IMAGE_HEIGHT,
    };
  }

  return (
    <div
      dir="ltr"
      className="border-border bg-card relative mx-auto h-fit w-full max-w-xl self-start overflow-hidden rounded-xl border"
      onPointerDown={(event) => {
        if (!draw) return;
        start.current = point(event);
      }}
      onPointerUp={(event) => {
        if (!draw || !start.current || !onDraw) return;
        const end = point(event);
        const r = Math.max(12, Math.hypot(end.x - start.current.x, end.y - start.current.y));
        onDraw({ cx: start.current.x, cy: start.current.y, r });
        start.current = null;
      }}
    >
      {photo ? (
        // The plate is a local file or an object URL from this browser.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt="" className="block h-auto w-full" />
      ) : (
        <canvas ref={canvasRef} className="block h-auto w-full" />
      )}
      <svg viewBox={`0 0 ${IMAGE_WIDTH} ${IMAGE_HEIGHT}`} className="absolute inset-0 h-full w-full">
        {request.annotations.map((shape) =>
          shape.kind === "circle" && shape.circle ? (
            <circle key={shape.id} cx={shape.circle.cx} cy={shape.circle.cy} r={shape.circle.r} fill="none" stroke="#6d28d9" strokeWidth={3} />
          ) : shape.rect ? (
            <rect key={shape.id} x={shape.rect.x} y={shape.rect.y} width={shape.rect.width} height={shape.rect.height} fill="none" stroke="#6d28d9" strokeWidth={3} />
          ) : null,
        )}
        {request.annotations.map((shape) => {
          const box = shape.kind === "circle" && shape.circle
            ? { x: shape.circle.cx, y: shape.circle.cy }
            : { x: (shape.rect?.x ?? 0) + 8, y: (shape.rect?.y ?? 0) + 16 };
          return (
            <text key={`${shape.id}-n`} x={box.x} y={box.y} fill="#4c1d95" fontSize={16} textAnchor="middle">
              {shape.number}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

function ReviewerForm({ request, reviewerId }: { request: ReviewRequest; reviewerId: string }) {
  const { lang, t } = useReviewLang();
  const person = personById(reviewerId);
  const role = person?.role ?? roleOf(reviewerId);
  const [verdicts, setVerdicts] = useState<Record<string, Verdict>>({});
  const [labels, setLabels] = useState<Record<string, string>>({});
  const [confidence, setConfidence] = useState<Record<string, Confidence>>({});
  const [comments, setComments] = useState<Record<string, string>>({});
  const [circles, setCircles] = useState<Record<string, { cx: number; cy: number; r: number }>>({});
  const [drawing, setDrawing] = useState<string | null>(null);
  const [missedLabel, setMissedLabel] = useState(REVIEW_CLASSES[0].id);
  const [missedCircle, setMissedCircle] = useState<{ cx: number; cy: number; r: number } | null>(null);
  const [sent, setSent] = useState(false);

  function submit() {
    const votes: ReviewVote[] = request.annotations.map((annotation) => ({
      id: `${reviewerId}-${annotation.id}-${Date.now().toString(36)}`,
      requestId: request.id,
      reviewerId,
      role,
      annotationId: annotation.id,
      verdict: verdicts[annotation.id] ?? "agree",
      correctLabelId: labels[annotation.id],
      correctedKind: circles[annotation.id] ? "circle" : undefined,
      correctedCircle: circles[annotation.id],
      confidence: confidence[annotation.id] ?? "medium",
      comment: comments[annotation.id] ?? "",
      at: new Date().toISOString(),
    }));
    if (missedCircle) {
      votes.push({
        id: `${reviewerId}-missed-${Date.now().toString(36)}`,
        requestId: request.id,
        reviewerId,
        role,
        annotationId: null,
        verdict: "missed",
        correctLabelId: missedLabel,
        correctedKind: "circle",
        correctedCircle: missedCircle,
        confidence: "medium",
        comment: "",
        at: new Date().toISOString(),
      });
    }
    submitReviewer(request.id, reviewerId, votes);
    setSent(true);
  }

  return (
    <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <Stage
        request={request}
        draw={drawing !== null}
        onDraw={(circle) => {
          if (drawing === "missed") setMissedCircle(circle);
          else if (drawing) setCircles((current) => ({ ...current, [drawing]: circle }));
          setDrawing(null);
        }}
      />
      <div className="space-y-3">
        <p className="text-sm font-medium">{t.reviewer}: {person ? person[lang] : reviewerId}</p>
        <p className="text-muted-foreground text-xs">{t.role}: {t[role === "open" ? "openRole" : role]}</p>
        {sent ? <p className="text-sm">{t.submitted}</p> : null}
        {request.annotations.map((annotation) => (
          <fieldset key={annotation.id} className="rounded-xl border p-3 text-sm">
            <legend className="px-1 font-medium">
              {t.annotation} {annotation.number} · {className(annotation.labelId, lang)}
            </legend>
            <div className="mt-2 flex flex-wrap gap-1">
              {(["agree", "wrong-label", "boundary"] as const).map((verdict) => (
                <Button
                  key={verdict}
                  type="button"
                  size="sm"
                  variant={verdicts[annotation.id] === verdict ? "default" : "outline"}
                  onClick={() => {
                    setVerdicts((current) => ({ ...current, [annotation.id]: verdict }));
                    setDrawing(verdict === "boundary" ? annotation.id : null);
                  }}
                >
                  {verdict === "agree" ? t.agree : verdict === "wrong-label" ? t.wrong : t.boundary}
                </Button>
              ))}
            </div>
            {verdicts[annotation.id] === "wrong-label" ? (
              <label className="mt-2 grid gap-1">
                <span>{t.correct}</span>
                <select className="border-input h-8 rounded-lg border px-2" value={labels[annotation.id] ?? annotation.labelId} onChange={(event) => setLabels((current) => ({ ...current, [annotation.id]: event.target.value }))}>
                  {REVIEW_CLASSES.map((item) => (
                    <option key={item.id} value={item.id}>{item[lang]}</option>
                  ))}
                </select>
              </label>
            ) : null}
            {verdicts[annotation.id] === "boundary" ? <p className="text-muted-foreground mt-2 text-xs">{t.draw}</p> : null}
            <label className="mt-2 grid gap-1">
              <span>{t.confidence}</span>
              <select className="border-input h-8 rounded-lg border px-2" value={confidence[annotation.id] ?? "medium"} onChange={(event) => setConfidence((current) => ({ ...current, [annotation.id]: event.target.value as Confidence }))}>
                <option value="low">{t.low}</option>
                <option value="medium">{t.medium}</option>
                <option value="high">{t.high}</option>
              </select>
            </label>
            <Textarea className="mt-2" placeholder={t.comment} value={comments[annotation.id] ?? ""} onChange={(event) => setComments((current) => ({ ...current, [annotation.id]: event.target.value }))} />
          </fieldset>
        ))}
        <div className="rounded-xl border p-3 text-sm">
          <Button type="button" size="sm" variant={drawing === "missed" ? "default" : "outline"} onClick={() => setDrawing("missed")}>
            {t.missed}
          </Button>
          <p className="text-muted-foreground mt-2 text-xs">{t.drawMissed}</p>
          <select className="border-input mt-2 h-8 w-full rounded-lg border px-2" value={missedLabel} onChange={(event) => setMissedLabel(event.target.value)}>
            {REVIEW_CLASSES.map((item) => (
              <option key={item.id} value={item.id}>{item[lang]}</option>
            ))}
          </select>
        </div>
        <Button type="button" onClick={submit}>{t.submit}</Button>
      </div>
    </div>
  );
}

function Consensus({ request }: { request: ReviewRequest }) {
  const { lang, t } = useReviewLang();
  const state = readReviews();
  const summary = summaryOf(state, request);
  const [requestOpen, setRequestOpen] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const json = JSON.stringify(buildCoco(state, request), null, 2);

  return (
    <div className="grid gap-4 p-4">
      <div className="flex flex-wrap gap-2">
        <Button type="button" onClick={() => setRequestOpen(true)}>{t.request}</Button>
        <Button type="button" variant="outline" onClick={() => setExportOpen(true)}>{t.export}</Button>
      </div>
      <section className="border-border bg-card rounded-xl border p-4">
        <h2 className="text-sm font-semibold">{t.summary}</h2>
        <p className="mt-2 text-sm">
          {t.reviewers}: {formatNumber(summary.reviewers, lang)} · {t.agreement}: {formatPercent(summary.agreement, lang)}
        </p>
        {request.audience === "everyone" ? <p className="text-muted-foreground mt-2 text-xs leading-relaxed">{t.everyoneNote}</p> : null}
      </section>
      <Stage request={request} draw={false} />
      <ul className="grid gap-3">
        {request.annotations.map((annotation) => {
          const row = consensusFor(state, request, annotation.id);
          const chip = row.status === "verified" ? t.verified : row.status === "disputed" ? t.disputed : t.adjudication;
          return (
            <li key={annotation.id} className="rounded-xl border p-3 text-sm">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{t.annotation} {annotation.number} · {className(annotation.labelId, lang)}</span>
                <span className="bg-muted rounded-full px-2 py-0.5 text-xs">{formatNumber(row.agree, lang)}/{formatNumber(row.experts, lang)}</span>
                <span className="bg-primary/10 text-primary rounded-full px-2 py-0.5 text-xs">{chip}</span>
              </div>
              <p className="text-muted-foreground mt-2 text-xs">
                {t.votes}: {row.breakdown.map((item) => `${className(item.labelId, lang)} ${item.count}`).join(" · ") || t.noSuggestion}
              </p>
              {row.boundaryIou !== null ? (
                <p className="text-muted-foreground text-xs">{t.iou}: {formatPercent(row.boundaryIou, lang)}</p>
              ) : null}
              <div className="mt-2 flex flex-wrap gap-2">
                <Button type="button" size="sm" variant="outline" onClick={() => decide(request.id, annotation.id, "original")}>{t.acceptOriginal}</Button>
                <Button type="button" size="sm" variant="outline" onClick={() => decide(request.id, annotation.id, "suggestion")}>{t.acceptSuggestion}</Button>
              </div>
              {row.decision ? <p className="mt-2 text-xs">{row.decision === "original" ? t.decidedOriginal : t.decidedSuggestion}</p> : null}
              <History requestId={request.id} annotationId={annotation.id} />
            </li>
          );
        })}
      </ul>
      <RequestReviewDialog open={requestOpen} onOpenChange={setRequestOpen} documentId={request.documentId} shapes={request.annotations} existing={request} />
      <Dialog open={exportOpen} onOpenChange={setExportOpen}>
        <DialogContent className="max-h-[85vh] overflow-auto sm:max-w-lg" dir={lang === "fa" ? "rtl" : "ltr"}>
          <DialogHeader>
            <DialogTitle>{t.export}</DialogTitle>
            <DialogDescription>{t.exportHint}</DialogDescription>
          </DialogHeader>
          <pre className="bg-muted max-h-80 overflow-auto rounded-lg p-3 text-xs" dir="ltr">{json}</pre>
          <Button
            type="button"
            onClick={() => {
              const blob = new Blob([json], { type: "application/json" });
              const url = URL.createObjectURL(blob);
              const link = document.createElement("a");
              link.href = url;
              link.download = "review-coco.json";
              link.click();
              URL.revokeObjectURL(url);
            }}
          >
            {t.download}
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function History({ requestId, annotationId }: { requestId: string; annotationId: string }) {
  const { t, lang } = useReviewLang();
  const rows = readReviews().decisions.filter((item) => item.requestId === requestId && item.annotationId === annotationId);
  if (rows.length === 0) return null;
  return (
    <div className="mt-2">
      <p className="text-xs font-medium">{t.history}</p>
      <ul className="text-muted-foreground mt-1 space-y-1 text-xs">
        {rows.map((row) => (
          <li key={row.id}>{formatDate(row.at, lang)} · {row.decision === "original" ? t.decidedOriginal : t.decidedSuggestion}</li>
        ))}
      </ul>
    </div>
  );
}
