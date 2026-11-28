"use client";

import { useSyncExternalStore } from "react";

const LANG_KEY = "raabin.lang";

const en = {
  request: "Request review",
  audience: "Who can review",
  everyone: "Everyone",
  followers: "My followers",
  people: "Specific people",
  blind: "Blind review",
  blindHint: "Reviewers cannot see each other’s votes until the review is closed.",
  deadline: "Deadline",
  classes: "Classes to review",
  minReviewers: "Minimum reviewers",
  status: "Status",
  open: "Open",
  closed: "Closed",
  save: "Save review request",
  link: "Shareable link",
  copy: "Copy link",
  copied: "Link copied.",
  browser: "Demo only. Reviews stay in this browser.",
  excluded: "Arrows, freehand strokes and text stay on the image but are not part of this boundary review.",
  reviewer: "Reviewer",
  role: "Role",
  agree: "Agree",
  wrong: "Wrong label",
  boundary: "Boundary inaccurate",
  missed: "Missed object",
  confidence: "Confidence",
  low: "Low",
  medium: "Medium",
  high: "High",
  comment: "Comment",
  submit: "Submit review",
  submitted: "Your review is stored in this browser.",
  correct: "Correct label",
  draw: "Draw the corrected shape on the image.",
  drawMissed: "Draw the missed object on the image.",
  consensus: "Consensus",
  summary: "Summary",
  agreement: "Agreement",
  reviewers: "Reviewers",
  verified: "Verified",
  disputed: "Disputed",
  adjudication: "Needs adjudication",
  acceptOriginal: "Accept original",
  acceptSuggestion: "Accept suggestion",
  decidedOriginal: "Owner kept the original.",
  decidedSuggestion: "Owner accepted a suggestion.",
  history: "History",
  votes: "Label votes",
  iou: "Boundary IoU",
  everyoneNote:
    "This review is open to everyone. Open-audience comments are kept, and they are not counted in the vote. Expert roles are weighted: pathologist, then resident, then student.",
  export: "Export preview",
  exportHint: "COCO JSON with review fields. Download stays in this browser.",
  download: "Download JSON",
  pathologist: "Pathologist",
  resident: "Resident",
  student: "Student",
  openRole: "Open reader",
  annotation: "Annotation",
  noSuggestion: "No differing suggestion yet.",
  private: "Yaakhté stays private. This review link still asks for the demo sign-in.",
} as const;

export type ReviewStrings = { [K in keyof typeof en]: string };

const fa: ReviewStrings = {
  request: "درخواست بازبینی",
  audience: "چه کسی بازبینی کند",
  everyone: "همه",
  followers: "دنبال‌کنندگان من",
  people: "افراد مشخص",
  blind: "بازبینی کور",
  blindHint: "بازبین‌ها تا بسته شدن بازبینی رأی یکدیگر را نمی‌بینند.",
  deadline: "مهلت",
  classes: "رده‌هایی که بازبینی می‌شوند",
  minReviewers: "کمینه‌ی بازبین",
  status: "وضعیت",
  open: "باز",
  closed: "بسته",
  save: "ذخیره‌ی درخواست بازبینی",
  link: "پیوند قابل اشتراک",
  copy: "رونوشت پیوند",
  copied: "پیوند رونوشت شد.",
  browser: "فقط نمایشی. بازبینی‌ها در همین مرورگر می‌مانند.",
  excluded: "پیکان، خط آزاد و متن روی تصویر می‌مانند و در بازبینی مرز شمرده نمی‌شوند.",
  reviewer: "بازبین",
  role: "نقش",
  agree: "موافق",
  wrong: "برچسب نادرست",
  boundary: "مرز نادقیق",
  missed: "شیء جاافتاده",
  confidence: "اطمینان",
  low: "کم",
  medium: "متوسط",
  high: "زیاد",
  comment: "توضیح",
  submit: "ثبت بازبینی",
  submitted: "بازبینی شما در همین مرورگر ذخیره شد.",
  correct: "برچسب درست",
  draw: "شکل اصلاح‌شده را روی تصویر بکشید.",
  drawMissed: "شیء جاافتاده را روی تصویر بکشید.",
  consensus: "اتفاق نظر",
  summary: "خلاصه",
  agreement: "توافق",
  reviewers: "بازبین‌ها",
  verified: "تأییدشده",
  disputed: "مورد اختلاف",
  adjudication: "نیاز به داوری",
  acceptOriginal: "پذیرفتن اصل",
  acceptSuggestion: "پذیرفتن پیشنهاد",
  decidedOriginal: "مالک، اصل را نگه داشت.",
  decidedSuggestion: "مالک، یک پیشنهاد را پذیرفت.",
  history: "سابقه",
  votes: "رأی برچسب‌ها",
  iou: "هم‌پوشانی مرز",
  everyoneNote:
    "این بازبینی برای همه باز است. توضیح مخاطب آزاد نگه داشته می‌شود و در رأی شمرده نمی‌شود. نقش متخصص وزن دارد: آسیب‌شناس، سپس رزیدنت، سپس دانشجو.",
  export: "پیش‌نمایش خروجی",
  exportHint: "JSON کوکو با فیلدهای بازبینی. دریافت در همین مرورگر می‌ماند.",
  download: "دریافت JSON",
  pathologist: "آسیب‌شناس",
  resident: "رزیدنت",
  student: "دانشجو",
  openRole: "خواننده‌ی آزاد",
  annotation: "حاشیه‌نگاری",
  noSuggestion: "پیشنهاد متفاوتی هنوز نیست.",
  private: "یاخته به‌طور پیش‌فرض خصوصی است. این پیوند بازبینی همچنان ورود نمایشی می‌خواهد.",
};

function readLang(): "en" | "fa" {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem(LANG_KEY) === "fa" ? "fa" : "en";
}

export function useReviewLang(): { lang: "en" | "fa"; t: ReviewStrings } {
  const lang = useSyncExternalStore(
    (onChange) => {
      window.addEventListener("storage", onChange);
      window.addEventListener("raabin-lang", onChange);
      return () => {
        window.removeEventListener("storage", onChange);
        window.removeEventListener("raabin-lang", onChange);
      };
    },
    readLang,
    () => "en" as const,
  );
  return { lang, t: lang === "fa" ? fa : en };
}

export function className(id: string, lang: "en" | "fa"): string {
  const table: Record<string, { en: string; fa: string }> = {
    neutrophil: { en: "Neutrophil", fa: "نوتروفیل" },
    lymphocyte: { en: "Lymphocyte", fa: "لنفوسیت" },
    monocyte: { en: "Monocyte", fa: "مونوسیت" },
    eosinophil: { en: "Eosinophil", fa: "ائوزینوفیل" },
    basophil: { en: "Basophil", fa: "بازوفیل" },
    blast: { en: "Blast", fa: "بلاست" },
  };
  return table[id]?.[lang] ?? id;
}
