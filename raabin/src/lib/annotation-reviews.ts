/**
 * Reads the review record Yaakhté writes on this origin.
 * If that record is not here yet, the owner's profile still shows the sample.
 */

export const REVIEW_STORAGE_KEY = "raabin.socialReviews";

export const REVIEWED_COUNTS: Record<string, number> = {
  "n-daneshvar": 120,
  "a-mehregan": 86,
  "sh-vafaei": 54,
  "k-partovi": 41,
  "m-solhjou": 22,
  "b-nikfar": 34,
};

/** Agreement of the seeded smear review, 13 agrees out of 16 expert marks. */
const SEEDED_WBC = { experts: 4, agreement: 13 / 16 };

export interface ReviewSummary {
  id: string;
  title: { en: string; fa: string };
  ownerId: string;
  status: "open" | "closed";
  audience: "everyone" | "followers" | "people";
  reviewers: number;
  agreement: number;
}

const SAMPLE: ReviewSummary[] = [
  {
    id: "rev-sample-smear",
    title: { en: "Paediatric smear, first pass", fa: "گسترش کودکان، دور نخست" },
    ownerId: "n-daneshvar",
    status: "open",
    audience: "everyone",
    reviewers: 4,
    agreement: 0.81,
  },
];

interface StoredVote {
  requestId: string;
  reviewerId: string;
  role?: string;
  annotationId: string | null;
  verdict: string;
}

interface StoredRequest {
  id: string;
  title: { en: string; fa: string };
  ownerId: string;
  status: "open" | "closed";
  audience: "everyone" | "followers" | "people";
}

export function badgeFor(datasetId: string): { experts: number; agreement: number } | null {
  if (typeof window === "undefined") {
    return datasetId === "raabin-wbc" ? SEEDED_WBC : null;
  }
  const raw = reviewsSnapshot();
  if (!raw) return datasetId === "raabin-wbc" ? SEEDED_WBC : null;
  try {
    const parsed = JSON.parse(raw) as {
      requests?: { id: string; datasetId?: string }[];
      votes?: StoredVote[];
    };
    const request = (parsed.requests ?? []).find((item) => item.datasetId === datasetId);
    if (!request) return datasetId === "raabin-wbc" ? SEEDED_WBC : null;
    const mine = (parsed.votes ?? []).filter(
      (vote) => vote.requestId === request.id && vote.role !== "open" && vote.annotationId,
    );
    if (mine.length === 0) return null;
    const experts = new Set(mine.map((vote) => vote.reviewerId)).size;
    const agree = mine.filter((vote) => vote.verdict === "agree").length;
    return { experts, agreement: agree / mine.length };
  } catch {
    return datasetId === "raabin-wbc" ? SEEDED_WBC : null;
  }
}

export function reviewsSnapshot(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(REVIEW_STORAGE_KEY) ?? "";
  } catch {
    return "";
  }
}

export function summariesFrom(raw: string, ownerId: string): ReviewSummary[] {
  if (!raw) return SAMPLE.filter((item) => item.ownerId === ownerId);
  try {
    const parsed = JSON.parse(raw) as { requests?: StoredRequest[]; votes?: StoredVote[] };
    const votes = parsed.votes ?? [];
    const rows = (parsed.requests ?? [])
      .filter((request) => request.ownerId === ownerId)
      .map((request) => {
        const mine = votes.filter((vote) => vote.requestId === request.id && vote.role !== "open" && vote.annotationId);
        const reviewers = new Set(mine.map((vote) => vote.reviewerId)).size;
        const agree = mine.filter((vote) => vote.verdict === "agree").length;
        return {
          id: request.id,
          title: request.title,
          ownerId: request.ownerId,
          status: request.status,
          audience: request.audience,
          reviewers,
          agreement: mine.length ? agree / mine.length : 0,
        };
      });
    return rows.length ? rows : SAMPLE.filter((item) => item.ownerId === ownerId);
  } catch {
    return SAMPLE.filter((item) => item.ownerId === ownerId);
  }
}
