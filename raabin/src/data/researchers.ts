import type { Researcher } from "./types";

/**
 * Researcher profiles.
 *
 * Every person here is invented, and the names are not those of real
 * researchers. That is deliberate and it is a rule for this repository:
 * the activity figures on these profiles - downloads, views, contribution
 * counts, follower counts and skill endorsements - are made up for the
 * demo, and made-up statistics must never be attached to a real person's
 * name. Location is the preview organisation's city, not a researched address.
 *
 * Real publications are a different matter. Those are facts, and they are
 * reproduced as written in `datasets.ts` and `citations.ts`, with their
 * real authors, as plain bibliographic text and never as a profile.
 */
export const researchers: Researcher[] = [
  {
    id: "n-daneshvar",
    name: { en: "Dr. Niloofar Daneshvar", fa: "دکتر نیلوفر دانشور" },
    title: { en: "Associate Professor of Hematology", fa: "دانشیار خون‌شناسی" },
    affiliation: {
      en: "Raabin Laboratory",
      fa: "آزمایشگاه رابین",
    },
    location: { en: "Tehran, Iran", fa: "تهران، ایران" },
    bio: {
      en: "Works on reproducible imaging protocols for peripheral blood. Her group built the capture and labelling pipeline behind several of the collections published here, and she curates the white blood cell taxonomy the platform uses.",
      fa: "روی روش‌های تکرارپذیر تصویربرداری از خون محیطی کار می‌کند. گروه او خط ثبت و برچسب‌گذاری پشت چند مجموعه‌ی منتشرشده در اینجا را ساخته است و واژگان گلبول سفید این سکو را سامان می‌دهد.",
    },
    expertise: [
      { area: { en: "Peripheral blood morphology", fa: "ریخت‌شناسی خون محیطی" }, endorsements: 18 },
      { area: { en: "Imaging protocol design", fa: "طراحی پروتکل تصویربرداری" }, endorsements: 11 },
      { area: { en: "Inter-observer agreement", fa: "توافق میان ناظران" }, endorsements: 7 },
    ],
    joinedAt: "2019-04-01",
    initials: "ND",
    tint: "oklch(0.62 0.17 275)",
    stats: {
      datasets: 4,
      uploads: 52,
      downloads: 11240,
      views: 31800,
      contributions: 640,
      annotations: 3820,
      followers: 186,
    },
    links: [
      { label: "ORCID", href: "#" },
      { label: "Google Scholar", href: "#" },
      { label: "raabindata.com", href: "#" },
    ],
    annotationProjects: [
      {
        id: "ap-1",
        name: { en: "WBC five-part differential", fa: "شمارش افتراقی پنج‌بخشی" },
        images: 420,
        labels: 5,
        updatedAt: "2026-09-18",
      },
      {
        id: "ap-2",
        name: { en: "Atypical lymphocyte review", fa: "بازبینی لنفوسیت غیرعادی" },
        images: 96,
        labels: 3,
        updatedAt: "2026-07-02",
      },
    ],
    projectIds: ["fp-paediatric-atlas"],
  },
  {
    id: "a-mehregan",
    name: { en: "Dr. Arash Mehregan", fa: "دکتر آرش مهرگان" },
    title: {
      en: "Assistant Professor of Medical Informatics",
      fa: "استادیار انفورماتیک پزشکی",
    },
    affiliation: {
      en: "Institute for Biomedical Computing",
      fa: "پژوهشکده‌ی محاسبات زیست‌پزشکی",
    },
    location: { en: "Tehran, Iran", fa: "تهران، ایران" },
    bio: {
      en: "Builds segmentation and classification models on cell imagery, and spends most of his time on the unglamorous part: making sure the ground truth a model is scored against was produced consistently.",
      fa: "مدل‌های قطعه‌بندی و رده‌بندی روی تصویر سلول می‌سازد و بیشتر وقتش صرف بخش کم‌جلوه‌ی کار می‌شود: اطمینان از این‌که داده‌ی مرجعی که مدل با آن سنجیده می‌شود یکدست تولید شده باشد.",
    },
    expertise: [
      { area: { en: "Semantic segmentation", fa: "قطعه‌بندی معنایی" }, endorsements: 14 },
      { area: { en: "Ground truth quality", fa: "کیفیت داده‌ی مرجع" }, endorsements: 9 },
      { area: { en: "Benchmark design", fa: "طراحی محک" }, endorsements: 6 },
    ],
    joinedAt: "2020-02-11",
    initials: "AM",
    tint: "oklch(0.58 0.15 240)",
    stats: {
      datasets: 3,
      uploads: 28,
      downloads: 7310,
      views: 19450,
      contributions: 388,
      annotations: 5140,
      followers: 142,
    },
    links: [
      { label: "ORCID", href: "#" },
      { label: "GitHub", href: "#" },
    ],
    annotationProjects: [
      {
        id: "ap-3",
        name: {
          en: "Nucleus and cytoplasm masks",
          fa: "ماسک هسته و سیتوپلاسم",
        },
        images: 1145,
        labels: 2,
        updatedAt: "2026-10-04",
      },
    ],
    projectIds: ["fp-open-benchmark"],
  },
  {
    id: "sh-vafaei",
    name: { en: "Dr. Shirin Vafaei", fa: "دکتر شیرین وفایی" },
    title: { en: "Clinical Hematopathologist", fa: "آسیب‌شناس بالینی خون" },
    affiliation: {
      en: "Shahid Rajaei Teaching Hospital",
      fa: "بیمارستان آموزشی شهید رجایی",
    },
    location: { en: "Tehran, Iran", fa: "تهران، ایران" },
    bio: {
      en: "Reads bone marrow and peripheral smears for a living, and reviews the labelling on the collections published here. Most of the disagreements that end up in the per-image notes are hers.",
      fa: "کارش خواندن لام‌های مغز استخوان و خون محیطی است و برچسب‌گذاری مجموعه‌های منتشرشده در اینجا را بازبینی می‌کند. بیشتر اختلاف‌نظرهایی که در یادداشت هر تصویر ثبت شده از اوست.",
    },
    expertise: [
      { area: { en: "Bone marrow cytology", fa: "یاخته‌شناسی مغز استخوان" }, endorsements: 16 },
      { area: { en: "Acute leukaemia", fa: "لوسمی حاد" }, endorsements: 12 },
      { area: { en: "Diagnostic review", fa: "بازبینی تشخیصی" }, endorsements: 8 },
    ],
    joinedAt: "2021-06-20",
    initials: "SV",
    tint: "oklch(0.6 0.16 330)",
    stats: {
      datasets: 2,
      uploads: 19,
      downloads: 4180,
      views: 12600,
      contributions: 512,
      annotations: 2970,
      followers: 97,
    },
    links: [{ label: "ORCID", href: "#" }],
    annotationProjects: [
      {
        id: "ap-4",
        name: { en: "Blast cell review set", fa: "مجموعه‌ی بازبینی سلول بلاست" },
        images: 310,
        labels: 4,
        updatedAt: "2026-08-25",
      },
    ],
    projectIds: ["fp-paediatric-atlas", "fp-marrow-scanner"],
  },
  {
    id: "k-partovi",
    name: { en: "Dr. Kaveh Partovi", fa: "دکتر کاوه پرتوی" },
    title: { en: "Research Fellow, Digital Pathology", fa: "پژوهشگر آسیب‌شناسی دیجیتال" },
    affiliation: {
      en: "Raabin Laboratory",
      fa: "آزمایشگاه رابین",
    },
    location: { en: "Tehran, Iran", fa: "تهران، ایران" },
    bio: {
      en: "Responsible for the whole-slide scanning setup and for keeping colour reproducible across stains, scanners and the years a long collection takes to assemble.",
      fa: "مسئول چیدمان پویش تمام‌لام و نگه‌داشتن رنگ به‌صورت تکرارپذیر در میان رنگ‌آمیزی‌ها، پویشگرها و سال‌هایی که گردآوری یک مجموعه‌ی بلند طول می‌کشد.",
    },
    expertise: [
      { area: { en: "Whole-slide imaging", fa: "تصویربرداری تمام‌لام" }, endorsements: 9 },
      { area: { en: "Stain normalisation", fa: "یکسان‌سازی رنگ‌آمیزی" }, endorsements: 7 },
      { area: { en: "Scanner calibration", fa: "کالیبراسیون پویشگر" }, endorsements: 5 },
    ],
    joinedAt: "2022-01-15",
    initials: "KP",
    tint: "oklch(0.56 0.13 200)",
    stats: {
      datasets: 2,
      uploads: 24,
      downloads: 2940,
      views: 9100,
      contributions: 221,
      annotations: 1480,
      followers: 64,
    },
    links: [
      { label: "ORCID", href: "#" },
      { label: "LinkedIn", href: "#" },
    ],
    annotationProjects: [
      {
        id: "ap-5",
        name: { en: "Lymph node region map", fa: "نقشه‌ی نواحی گره لنفاوی" },
        images: 180,
        labels: 6,
        updatedAt: "2026-06-11",
      },
    ],
    projectIds: ["fp-marrow-scanner"],
  },
  {
    id: "m-solhjou",
    name: { en: "Dr. Mitra Solhjou", fa: "دکتر میترا صلح‌جو" },
    title: { en: "Senior Laboratory Scientist", fa: "کارشناس ارشد آزمایشگاه" },
    affiliation: {
      en: "Nimaad Health Technologies",
      fa: "فناوری‌های سلامت نیماد",
    },
    location: { en: "Tehran, Iran", fa: "تهران، ایران" },
    bio: {
      en: "Works on low-cost capture: what a phone camera on a standard laboratory microscope can and cannot resolve, and how to document the difference so a model trained on one does not quietly fail on the other.",
      fa: "روی ثبت کم‌هزینه کار می‌کند: این‌که دوربین گوشی روی میکروسکوپ معمول آزمایشگاه چه چیزی را تفکیک می‌کند و چه چیزی را نه، و چگونه این تفاوت را مستند کنیم تا مدلی که روی یکی آموزش دیده، بی‌سروصدا روی دیگری شکست نخورد.",
    },
    expertise: [
      { area: { en: "Smartphone microscopy", fa: "میکروسکوپ گوشی هوشمند" }, endorsements: 8 },
      { area: { en: "Capture standardisation", fa: "استانداردسازی ثبت تصویر" }, endorsements: 6 },
      { area: { en: "Field deployment", fa: "استقرار میدانی" }, endorsements: 4 },
    ],
    joinedAt: "2023-03-08",
    initials: "MS",
    tint: "oklch(0.6 0.14 150)",
    stats: {
      datasets: 2,
      uploads: 16,
      downloads: 1860,
      views: 6450,
      contributions: 174,
      annotations: 960,
      followers: 51,
    },
    links: [{ label: "ORCID", href: "#" }],
    annotationProjects: [
      {
        id: "ap-6",
        name: { en: "Phone-captured WBC pilot", fa: "پیش‌آزمون گلبول سفید با گوشی" },
        images: 240,
        labels: 5,
        updatedAt: "2026-10-29",
      },
    ],
    projectIds: ["fp-field-microscopy"],
  },
  {
    id: "b-nikfar",
    name: { en: "Dr. Behrad Nikfar", fa: "دکتر بهراد نیک‌فر" },
    title: { en: "Lecturer in Biostatistics", fa: "مدرس آمار زیستی" },
    affiliation: {
      en: "Institute for Biomedical Computing",
      fa: "پژوهشکده‌ی محاسبات زیست‌پزشکی",
    },
    location: { en: "Tehran, Iran", fa: "تهران، ایران" },
    bio: {
      en: "Designs the evaluation protocols: how a dataset is split, what a reported accuracy is allowed to claim, and which comparisons between published models are actually comparisons.",
      fa: "پروتکل‌های ارزیابی را طراحی می‌کند: این‌که یک مجموعه‌داده چگونه تقسیم شود، یک دقت گزارش‌شده مجاز به ادعای چیست، و کدام مقایسه میان مدل‌های منتشرشده واقعاً مقایسه است.",
    },
    expertise: [
      { area: { en: "Evaluation protocols", fa: "پروتکل‌های ارزیابی" }, endorsements: 10 },
      { area: { en: "Statistical power", fa: "توان آماری" }, endorsements: 7 },
      { area: { en: "Reporting standards", fa: "استانداردهای گزارش‌دهی" }, endorsements: 5 },
    ],
    joinedAt: "2021-11-02",
    initials: "BN",
    tint: "oklch(0.58 0.15 60)",
    stats: {
      datasets: 1,
      uploads: 9,
      downloads: 1120,
      views: 4300,
      contributions: 203,
      annotations: 410,
      followers: 38,
    },
    links: [
      { label: "ORCID", href: "#" },
      { label: "Google Scholar", href: "#" },
    ],
    annotationProjects: [],
    projectIds: ["fp-open-benchmark"],
  },
];

export function getResearcher(id: string): Researcher | undefined {
  return researchers.find((r) => r.id === id);
}

export function researcherIds(): string[] {
  return researchers.map((r) => r.id);
}
