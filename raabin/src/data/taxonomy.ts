import type { Localized } from "@/lib/i18n";
import type { LicenceId, ModalityId, SampleTypeId } from "./types";

/**
 * Labels for the filter vocabulary, in both languages.
 *
 * Separate from the dictionaries in `lib/strings.ts` because these are the
 * names of things in the data, not interface copy - the filter rail builds
 * itself from this list, so adding a sample type is a one-line change here.
 */

export const sampleTypes: { id: SampleTypeId; label: Localized }[] = [
  { id: "wbc", label: { en: "White blood cells", fa: "گلبول سفید" } },
  { id: "peripheral-smear", label: { en: "Peripheral smear", fa: "گسترش خون محیطی" } },
  { id: "bone-marrow", label: { en: "Bone marrow", fa: "مغز استخوان" } },
  { id: "leukaemia", label: { en: "Leukaemia", fa: "سرطان خون" } },
  { id: "tissue", label: { en: "Tissue section", fa: "برش بافتی" } },
  { id: "platelet", label: { en: "Platelets", fa: "پلاکت" } },
];

export const modalities: { id: ModalityId; label: Localized }[] = [
  {
    id: "light-microscopy",
    label: { en: "Light microscopy", fa: "میکروسکوپ نوری" },
  },
  {
    id: "phase-contrast",
    label: { en: "Phase contrast", fa: "کنتراست فاز" },
  },
  {
    id: "histopathology",
    label: { en: "Histopathology", fa: "آسیب‌شناسی بافتی" },
  },
  {
    id: "smartphone-microscopy",
    label: { en: "Smartphone microscopy", fa: "میکروسکوپ گوشی هوشمند" },
  },
  {
    id: "whole-slide",
    label: { en: "Whole-slide imaging", fa: "تصویربرداری تمام‌لام" },
  },
];

export const licences: {
  id: LicenceId;
  label: Localized;
  short: string;
  description: Localized;
}[] = [
  {
    id: "cc-by-4.0",
    label: { en: "CC BY 4.0", fa: "CC BY 4.0" },
    short: "CC BY 4.0",
    description: {
      en: "Anyone may use, change and redistribute the data, including commercially, as long as they credit you.",
      fa: "هرکس می‌تواند داده را به کار ببرد، تغییر دهد و بازنشر کند، حتی تجاری، به شرط آن‌که نام شما را بیاورد.",
    },
  },
  {
    id: "cc-by-nc-4.0",
    label: { en: "CC BY-NC 4.0", fa: "CC BY-NC 4.0" },
    short: "CC BY-NC 4.0",
    description: {
      en: "Use and redistribution with credit, but not for commercial purposes.",
      fa: "استفاده و بازنشر با ذکر نام، اما نه برای مقاصد تجاری.",
    },
  },
  {
    id: "cc-by-sa-4.0",
    label: { en: "CC BY-SA 4.0", fa: "CC BY-SA 4.0" },
    short: "CC BY-SA 4.0",
    description: {
      en: "Use and redistribution with credit, provided anything derived from it carries the same licence.",
      fa: "استفاده و بازنشر با ذکر نام، به شرط آن‌که هر اثر برگرفته از آن همین مجوز را داشته باشد.",
    },
  },
  {
    id: "cc0-1.0",
    label: { en: "CC0 1.0", fa: "CC0 1.0" },
    short: "CC0 1.0",
    description: {
      en: "Placed in the public domain. No conditions at all, not even attribution.",
      fa: "در مالکیت عمومی. بدون هیچ شرطی، حتی ذکر نام.",
    },
  },
];

export const sizeBuckets = [
  { id: "small", max: 1 },
  { id: "medium", max: 10 },
  { id: "large", max: Infinity },
] as const;

export type SizeBucketId = (typeof sizeBuckets)[number]["id"];

export function sampleTypeLabel(id: SampleTypeId): Localized {
  return (
    sampleTypes.find((s) => s.id === id)?.label ?? { en: id, fa: id }
  );
}

export function modalityLabel(id: ModalityId): Localized {
  return modalities.find((m) => m.id === id)?.label ?? { en: id, fa: id };
}

export function licenceLabel(id: LicenceId): Localized {
  return licences.find((l) => l.id === id)?.label ?? { en: id, fa: id };
}

export function licenceDescription(id: LicenceId): Localized {
  return (
    licences.find((l) => l.id === id)?.description ?? { en: "", fa: "" }
  );
}

export function sizeBucketOf(sizeGb: number): SizeBucketId {
  if (sizeGb < 1) return "small";
  if (sizeGb <= 10) return "medium";
  return "large";
}
