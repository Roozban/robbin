import { db } from "@/lib/db";
import type { Annotation, Doc } from "@/lib/types";

/**
 * Social review of annotations. Stored in localStorage under a key Raabin
 * reads on the same origin. Nothing is sent to a server.
 */

export const REVIEW_STORAGE_KEY = "raabin.socialReviews";
export const SAMPLE_REQUEST_ID = "rev-sample-smear";
export const SAMPLE_DOC_ID = "sample-smear";
export const IMAGE_WIDTH = 640;
export const IMAGE_HEIGHT = 480;

export type Audience = "everyone" | "followers" | "people";
export type ReviewStatus = "open" | "closed";
export type Verdict = "agree" | "wrong-label" | "boundary" | "missed";
export type Confidence = "low" | "medium" | "high";
export type ReviewerRole = "pathologist" | "resident" | "student" | "open";
export type ConsensusChip = "verified" | "disputed" | "adjudication";
export type OwnerDecision = "original" | "suggestion";

export interface ReviewClass {
  id: string;
  en: string;
  fa: string;
}

export const REVIEW_CLASSES: readonly ReviewClass[] = [
  { id: "neutrophil", en: "Neutrophil", fa: "نوتروفیل" },
  { id: "lymphocyte", en: "Lymphocyte", fa: "لنفوسیت" },
  { id: "monocyte", en: "Monocyte", fa: "مونوسیت" },
  { id: "eosinophil", en: "Eosinophil", fa: "ائوزینوفیل" },
  { id: "basophil", en: "Basophil", fa: "بازوفیل" },
  { id: "blast", en: "Blast", fa: "بلاست" },
];

export interface ReviewPerson {
  id: string;
  en: string;
  fa: string;
  role: ReviewerRole;
}

export const REVIEW_PEOPLE: readonly ReviewPerson[] = [
  { id: "n-daneshvar", en: "Dr. Niloofar Daneshvar", fa: "دکتر نیلوفر دانشور", role: "pathologist" },
  { id: "a-mehregan", en: "Dr. Arash Mehregan", fa: "دکتر آرش مهرگان", role: "pathologist" },
  { id: "sh-vafaei", en: "Dr. Shahrzad Vafaei", fa: "دکتر شهرزاد وفایی", role: "resident" },
  { id: "k-partovi", en: "Dr. Kaveh Partovi", fa: "دکتر کاوه پرتوی", role: "pathologist" },
  { id: "m-solhjou", en: "Dr. Mitra Solhjou", fa: "دکتر میترا صلح‌جو", role: "student" },
  { id: "b-nikfar", en: "Dr. Behrad Nikfar", fa: "دکتر بهراد نیک‌فر", role: "resident" },
];

export const ROLE_WEIGHT: Record<ReviewerRole, number> = {
  pathologist: 3,
  resident: 2,
  student: 1,
  open: 0,
};

export function personById(id: string): ReviewPerson | undefined {
  return REVIEW_PEOPLE.find((person) => person.id === id);
}

export function roleOf(id: string): ReviewerRole {
  return personById(id)?.role ?? "open";
}

export interface CircleShape {
  cx: number;
  cy: number;
  r: number;
}

export interface RectShape {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ReviewShape {
  id: string;
  number: number;
  labelId: string;
  kind: "circle" | "rect";
  circle?: CircleShape;
  rect?: RectShape;
}

export interface ReviewRequest {
  id: string;
  documentId: string;
  title: { en: string; fa: string };
  ownerId: string;
  audience: Audience;
  peopleIds: string[];
  blind: boolean;
  deadline: string | null;
  classIds: string[];
  minReviewers: number;
  status: ReviewStatus;
  createdAt: string;
  annotations: ReviewShape[];
  /** Raabin dataset this review is about, when it is one of the fixtures. */
  datasetId?: string;
}

export interface ReviewVote {
  id: string;
  requestId: string;
  reviewerId: string;
  role: ReviewerRole;
  annotationId: string | null;
  verdict: Verdict;
  correctLabelId?: string;
  correctedKind?: "circle" | "rect";
  correctedCircle?: CircleShape;
  correctedRect?: RectShape;
  confidence: Confidence;
  comment: string;
  at: string;
}

export interface Adjudication {
  id: string;
  requestId: string;
  annotationId: string;
  decision: OwnerDecision;
  at: string;
}

export interface SocialReviewState {
  requests: ReviewRequest[];
  votes: ReviewVote[];
  decisions: Adjudication[];
}

const listeners = new Set<() => void>();
let version = 0;

export function subscribeReviews(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

export function reviewVersion(): number {
  return version;
}

function sampleShapes(): ReviewShape[] {
  return [
    { id: "ann-1", number: 1, labelId: "neutrophil", kind: "circle", circle: { cx: 160, cy: 150, r: 42 } },
    { id: "ann-2", number: 2, labelId: "lymphocyte", kind: "circle", circle: { cx: 340, cy: 190, r: 28 } },
    { id: "ann-3", number: 3, labelId: "blast", kind: "rect", rect: { x: 430, y: 250, width: 120, height: 90 } },
    { id: "ann-4", number: 4, labelId: "eosinophil", kind: "circle", circle: { cx: 220, cy: 340, r: 36 } },
  ];
}

export function seedState(): SocialReviewState {
  const request: ReviewRequest = {
    id: SAMPLE_REQUEST_ID,
    documentId: SAMPLE_DOC_ID,
    title: { en: "Paediatric smear, first pass", fa: "گسترش کودکان، دور نخست" },
    ownerId: "n-daneshvar",
    audience: "everyone",
    peopleIds: [],
    blind: true,
    deadline: "2026-12-15",
    classIds: REVIEW_CLASSES.map((item) => item.id),
    minReviewers: 3,
    status: "open",
    createdAt: "2026-11-20T08:00:00.000Z",
    annotations: sampleShapes(),
    datasetId: "raabin-wbc",
  };
  const at = "2026-11-21T10:00:00.000Z";
  function vote(
    reviewerId: string,
    annotationId: string,
    verdict: Verdict,
    extra: Partial<ReviewVote> = {},
  ): ReviewVote {
    return {
      id: `${reviewerId}-${annotationId}`,
      requestId: request.id,
      reviewerId,
      role: roleOf(reviewerId),
      annotationId,
      verdict,
      confidence: "high",
      comment: "",
      at,
      ...extra,
    };
  }
  const votes: ReviewVote[] = [
    vote("a-mehregan", "ann-1", "agree"),
    vote("sh-vafaei", "ann-1", "agree"),
    vote("k-partovi", "ann-1", "agree"),
    vote("m-solhjou", "ann-1", "agree", { confidence: "medium" }),
    vote("a-mehregan", "ann-2", "agree"),
    vote("sh-vafaei", "ann-2", "wrong-label", { correctLabelId: "monocyte", confidence: "medium", comment: "Nuclear shape fits a monocyte." }),
    vote("k-partovi", "ann-2", "agree"),
    vote("m-solhjou", "ann-2", "agree", { confidence: "low" }),
    vote("a-mehregan", "ann-3", "boundary", {
      correctedKind: "rect",
      correctedRect: { x: 418, y: 236, width: 146, height: 112 },
      confidence: "high",
      comment: "The box clips the cytoplasm.",
    }),
    vote("sh-vafaei", "ann-3", "agree"),
    vote("k-partovi", "ann-3", "boundary", {
      correctedKind: "rect",
      correctedRect: { x: 422, y: 242, width: 138, height: 104 },
      confidence: "medium",
    }),
    vote("m-solhjou", "ann-3", "agree", { confidence: "low" }),
    vote("a-mehregan", "ann-4", "agree"),
    vote("sh-vafaei", "ann-4", "agree"),
    vote("k-partovi", "ann-4", "agree"),
    vote("m-solhjou", "ann-4", "agree"),
    {
      id: "open-ann-2",
      requestId: request.id,
      reviewerId: "open-reader",
      role: "open",
      annotationId: "ann-2",
      verdict: "wrong-label",
      correctLabelId: "basophil",
      confidence: "low",
      comment: "Open comment, not counted as a vote.",
      at,
    },
  ];
  return {
    requests: [request],
    votes,
    decisions: [
      {
        id: "dec-ann-1",
        requestId: request.id,
        annotationId: "ann-1",
        decision: "original",
        at: "2026-11-22T09:00:00.000Z",
      },
    ],
  };
}

export function readReviews(): SocialReviewState {
  if (typeof window === "undefined") return seedState();
  try {
    const raw = window.localStorage.getItem(REVIEW_STORAGE_KEY);
    if (!raw) return seedState();
    const parsed = JSON.parse(raw) as SocialReviewState;
    if (!parsed.requests?.length) return seedState();
    return {
      requests: parsed.requests,
      votes: parsed.votes ?? [],
      decisions: parsed.decisions ?? [],
    };
  } catch {
    return seedState();
  }
}

export function writeReviews(state: SocialReviewState): void {
  try {
    window.localStorage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // The preview still updates listeners for this view.
  }
  version += 1;
  listeners.forEach((listener) => listener());
}

export function ensureReviewSeed(): SocialReviewState {
  const current = readReviews();
  if (typeof window !== "undefined" && !window.localStorage.getItem(REVIEW_STORAGE_KEY)) {
    writeReviews(current);
  }
  return current;
}

export function requestById(state: SocialReviewState, id: string): ReviewRequest | undefined {
  return state.requests.find((item) => item.id === id);
}

export function bboxOf(shape: { kind: "circle" | "rect"; circle?: CircleShape; rect?: RectShape }): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  if (shape.kind === "rect" && shape.rect) return shape.rect;
  const circle = shape.circle ?? { cx: 0, cy: 0, r: 1 };
  return { x: circle.cx - circle.r, y: circle.cy - circle.r, width: circle.r * 2, height: circle.r * 2 };
}

export function iou(a: { x: number; y: number; width: number; height: number }, b: typeof a): number {
  const x1 = Math.max(a.x, b.x);
  const y1 = Math.max(a.y, b.y);
  const x2 = Math.min(a.x + a.width, b.x + b.width);
  const y2 = Math.min(a.y + a.height, b.y + b.height);
  const inter = Math.max(0, x2 - x1) * Math.max(0, y2 - y1);
  const union = a.width * a.height + b.width * b.height - inter;
  return union <= 0 ? 0 : inter / union;
}

export interface AnnotationConsensus {
  agree: number;
  experts: number;
  weighted: number;
  status: ConsensusChip;
  breakdown: { labelId: string; count: number }[];
  boundaryIou: number | null;
  decision: OwnerDecision | null;
}

export function consensusFor(state: SocialReviewState, request: ReviewRequest, annotationId: string): AnnotationConsensus {
  const votes = state.votes.filter(
    (vote) => vote.requestId === request.id && vote.annotationId === annotationId && vote.verdict !== "missed",
  );
  const experts = votes.filter((vote) => ROLE_WEIGHT[vote.role] > 0);
  const agree = experts.filter((vote) => vote.verdict === "agree").length;
  let agreeWeight = 0;
  let totalWeight = 0;
  for (const vote of experts) {
    const weight = ROLE_WEIGHT[vote.role];
    totalWeight += weight;
    if (vote.verdict === "agree") agreeWeight += weight;
  }
  const counts = new Map<string, number>();
  const original = request.annotations.find((item) => item.id === annotationId);
  for (const vote of experts) {
    if (vote.verdict === "boundary") continue;
    const label = vote.verdict === "wrong-label" && vote.correctLabelId ? vote.correctLabelId : original?.labelId ?? "";
    if (!label) continue;
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  const boundaries = experts.filter((vote) => vote.verdict === "boundary" && original);
  let boundaryIou: number | null = null;
  if (original && boundaries.length) {
    const originBox = bboxOf(original);
    const scores = boundaries.map((vote) => {
      const box = bboxOf({
        kind: vote.correctedKind ?? original.kind,
        circle: vote.correctedCircle,
        rect: vote.correctedRect,
      });
      return iou(originBox, box);
    });
    boundaryIou = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  }
  const labelsDisagree = [...counts.keys()].filter(Boolean).length > 1;
  const hasBoundary = boundaries.length > 0;
  const weighted = totalWeight === 0 ? 0 : agreeWeight / totalWeight;
  let status: ConsensusChip = "verified";
  if (labelsDisagree) status = "disputed";
  else if (hasBoundary) status = "adjudication";
  else if (weighted < 0.75) status = "disputed";
  const matches = state.decisions.filter((item) => item.requestId === request.id && item.annotationId === annotationId);
  const decision = matches.length ? matches[matches.length - 1].decision : null;
  return {
    agree,
    experts: experts.length,
    weighted,
    status,
    breakdown: [...counts.entries()].map(([labelId, count]) => ({ labelId, count })),
    boundaryIou,
    decision,
  };
}

export function summaryOf(state: SocialReviewState, request: ReviewRequest): { reviewers: number; agreement: number } {
  const ids = new Set(
    state.votes.filter((vote) => vote.requestId === request.id && ROLE_WEIGHT[vote.role] > 0).map((vote) => vote.reviewerId),
  );
  if (request.annotations.length === 0) return { reviewers: ids.size, agreement: 0 };
  const scores = request.annotations.map((annotation) => consensusFor(state, request, annotation.id).weighted);
  const agreement = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  return { reviewers: ids.size, agreement };
}

export function saveRequest(next: ReviewRequest): void {
  const state = readReviews();
  const exists = state.requests.some((item) => item.id === next.id);
  writeReviews({
    ...state,
    requests: exists ? state.requests.map((item) => (item.id === next.id ? next : item)) : [next, ...state.requests],
  });
}

export function submitReviewer(requestId: string, reviewerId: string, votes: ReviewVote[]): void {
  const state = readReviews();
  const rest = state.votes.filter((vote) => !(vote.requestId === requestId && vote.reviewerId === reviewerId));
  writeReviews({ ...state, votes: [...rest, ...votes] });
}

export function decide(requestId: string, annotationId: string, decision: OwnerDecision): void {
  const state = readReviews();
  const next: Adjudication = {
    id: `dec-${annotationId}-${Date.now().toString(36)}`,
    requestId,
    annotationId,
    decision,
    at: new Date().toISOString(),
  };
  writeReviews({ ...state, decisions: [...state.decisions, next] });
}

export function buildCoco(state: SocialReviewState, request: ReviewRequest): unknown {
  return {
    info: {
      description: request.title.en,
      note: "Preview only. Stored in this browser.",
    },
    images: [{ id: 1, file_name: "sample-smear.png", width: IMAGE_WIDTH, height: IMAGE_HEIGHT }],
    categories: REVIEW_CLASSES.map((item, index) => ({ id: index + 1, name: item.id })),
    annotations: request.annotations.map((annotation, index) => ({
      id: index + 1,
      image_id: 1,
      category_id: REVIEW_CLASSES.findIndex((item) => item.id === annotation.labelId) + 1,
      bbox: (() => {
        const box = bboxOf(annotation);
        return [Math.round(box.x), Math.round(box.y), Math.round(box.width), Math.round(box.height)];
      })(),
    })),
    reviews: state.votes
      .filter((vote) => vote.requestId === request.id)
      .map((vote) => ({
        reviewer_id: vote.reviewerId,
        role: vote.role,
        weight: ROLE_WEIGHT[vote.role],
        annotation_id: vote.annotationId,
        verdict: vote.verdict,
        correct_label: vote.correctLabelId ?? null,
        confidence: vote.confidence,
        comment: vote.comment,
        counted: ROLE_WEIGHT[vote.role] > 0,
      })),
    consensus: request.annotations.map((annotation) => {
      const row = consensusFor(state, request, annotation.id);
      return {
        annotation_id: annotation.id,
        status: row.status,
        agreement: `${row.agree}/${row.experts}`,
        weighted: Number(row.weighted.toFixed(2)),
        boundary_iou: row.boundaryIou === null ? null : Number(row.boundaryIou.toFixed(2)),
        owner_decision: row.decision,
      };
    }),
    versions: state.decisions
      .filter((item) => item.requestId === request.id)
      .map((item) => ({ annotation_id: item.annotationId, decision: item.decision, at: item.at })),
  };
}

export function paintSmear(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d");
  if (!context) return;
  canvas.width = IMAGE_WIDTH;
  canvas.height = IMAGE_HEIGHT;
  context.fillStyle = "#f6e7ea";
  context.fillRect(0, 0, IMAGE_WIDTH, IMAGE_HEIGHT);
  const blobs = [
    { x: 160, y: 150, r: 46, fill: "#d98aa4" },
    { x: 340, y: 190, r: 30, fill: "#c46b8a" },
    { x: 490, y: 295, r: 54, fill: "#e0a0b4" },
    { x: 220, y: 340, r: 38, fill: "#cc7f9c" },
    { x: 80, y: 300, r: 18, fill: "#e7b4c4" },
    { x: 520, y: 120, r: 22, fill: "#d7a0b2" },
  ];
  for (const blob of blobs) {
    context.beginPath();
    context.fillStyle = blob.fill;
    context.arc(blob.x, blob.y, blob.r, 0, Math.PI * 2);
    context.fill();
    context.beginPath();
    context.fillStyle = "#8d4d68";
    context.arc(blob.x - blob.r * 0.1, blob.y, blob.r * 0.45, 0, Math.PI * 2);
    context.fill();
  }
}

export function smearBlob(): Promise<Blob> {
  const canvas = document.createElement("canvas");
  paintSmear(canvas);
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("Could not draw the sample smear."));
    }, "image/png");
  });
}

export async function ensureSampleDocument(): Promise<void> {
  const existing = await db.documents.get(SAMPLE_DOC_ID);
  if (existing) return;
  const blob = await smearBlob();
  const bitmap = await createImageBitmap(blob);
  const canvas = document.createElement("canvas");
  canvas.width = 320;
  canvas.height = 240;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, 320, 240);
  const doc: Doc = {
    id: SAMPLE_DOC_ID,
    name: "sample-smear.png",
    type: "image",
    blob,
    width: IMAGE_WIDTH,
    height: IMAGE_HEIGHT,
    tags: ["review", "sample"],
    createdAt: Date.parse("2026-11-20T08:00:00.000Z"),
    thumbnail: canvas.toDataURL("image/jpeg", 0.72),
  };
  await db.documents.add(doc);
  const annotations: Annotation[] = sampleShapes().map((shape) => ({
    id: shape.id,
    documentId: SAMPLE_DOC_ID,
    number: shape.number,
    shape: shape.kind,
    geometry: shape.kind === "circle" && shape.circle
      ? shape.circle
      : shape.rect ?? { x: 0, y: 0, width: 1, height: 1 },
    color: "#7c3aed",
    strokeWidth: 3,
    note: shape.labelId,
    createdAt: Date.parse("2026-11-20T08:00:00.000Z"),
  }));
  await db.annotations.bulkAdd(annotations);
}

export function readDemoResearcher(): { username: string; researcherId: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem("raabin.demo.session");
    if (!raw) return null;
    const username = (JSON.parse(raw) as { username?: string }).username;
    if (username === "daneshvar") return { username, researcherId: "n-daneshvar" };
    if (username === "nikfar") return { username, researcherId: "b-nikfar" };
    return null;
  } catch {
    return null;
  }
}
