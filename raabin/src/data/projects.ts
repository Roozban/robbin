import type { FundingProject } from "./types";

/**
 * Funding projects.
 *
 * Nothing here is live: there is no payment path in this build and the
 * pages say so plainly. The amounts are illustrative, the people are the
 * fictional profiles from `researchers.ts`.
 */
export const projects: FundingProject[] = [
  {
    id: "fp-paediatric-atlas",
    title: {
      en: "A paediatric blood cell atlas",
      fa: "اطلس سلول‌های خونی کودکان",
    },
    summary: {
      en: "Extend the paediatric smear subset into a full reference atlas covering the first fourteen years of life.",
      fa: "گسترش زیرمجموعه‌ی گسترش خون کودکان به یک اطلس مرجع کامل برای چهارده سال نخست زندگی.",
    },
    description: [
      {
        en: "Reference values for a child are not adult values scaled down. The normal lymphocyte fraction peaks in the second year of life and falls through childhood, and a classifier that has only seen adult blood reads a perfectly healthy toddler as abnormal. The existing paediatric subset shows the effect. It is not large enough to fix it.",
        fa: "مقادیر مرجع کودک، مقادیر بزرگسال در مقیاس کوچک‌تر نیستند. نسبت طبیعی لنفوسیت در سال دوم زندگی به اوج می‌رسد و در طول کودکی افت می‌کند، و رده‌بندی‌کننده‌ای که فقط خون بزرگسال دیده، یک نوپای کاملاً سالم را غیرعادی می‌خواند. زیرمجموعه‌ی موجود کودکان این اثر را نشان می‌دهد. برای رفعش به‌اندازه‌ی کافی بزرگ نیست.",
      },
      {
        en: "This project collects and labels 25,000 further cells across narrow age bands, with two independent readers per cell, and publishes the result under CC BY alongside the age-stratified reference distributions. The money goes to reader time, which is the real cost: the slides exist, the labelling does not.",
        fa: "این پروژه ۲۵٬۰۰۰ سلول دیگر را در بازه‌های سنی باریک گردآوری و برچسب‌گذاری می‌کند، با دو خواننده‌ی مستقل برای هر سلول، و نتیجه را زیر مجوز CC BY همراه با توزیع‌های مرجع لایه‌بندی‌شده بر پایه‌ی سن منتشر می‌کند. پول صرف زمان خواننده می‌شود، که هزینه‌ی واقعی همان است: لام‌ها هستند، برچسب‌گذاری نیست.",
      },
    ],
    leadId: "n-daneshvar",
    collaboratorIds: ["sh-vafaei"],
    datasetIds: ["paediatric-peripheral-smear"],
    targetAmount: 48_000,
    raisedAmount: 31_200,
    backers: 84,
    daysLeft: 42,
    nonFinancialNeeds: [
      {
        en: "Haematologists willing to take review shifts, two hours a week",
        fa: "خون‌شناسانی که هفته‌ای دو ساعت نوبت بازبینی بردارند",
      },
      {
        en: "Paediatric laboratories able to share de-identified archive slides",
        fa: "آزمایشگاه‌های کودکان که بتوانند لام‌های بایگانی ناشناس‌شده را هم‌رسانی کنند",
      },
      {
        en: "A statistician for the age-band reference intervals",
        fa: "یک آمارشناس برای بازه‌های مرجع سنی",
      },
    ],
    expectedOutput: [
      {
        en: "25,000 newly labelled cells, published under CC BY 4.0",
        fa: "۲۵٬۰۰۰ سلول تازه برچسب‌خورده، منتشرشده زیر CC BY 4.0",
      },
      {
        en: "Age-stratified reference distributions, with the raw counts",
        fa: "توزیع‌های مرجع لایه‌بندی‌شده بر پایه‌ی سن، همراه با شمارش خام",
      },
      {
        en: "A paper describing the collection and the disagreement rates",
        fa: "مقاله‌ای در شرح مجموعه و نرخ‌های اختلاف",
      },
    ],
    timeline: [
      {
        period: { en: "Months 1 to 3", fa: "ماه ۱ تا ۳" },
        milestone: {
          en: "Slide collection and consent review completed",
          fa: "گردآوری لام و بازبینی رضایت‌نامه به پایان می‌رسد",
        },
      },
      {
        period: { en: "Months 4 to 9", fa: "ماه ۴ تا ۹" },
        milestone: {
          en: "Capture and double labelling, released in quarterly batches",
          fa: "ثبت تصویر و برچسب‌گذاری دوگانه، انتشار در دسته‌های سه‌ماهه",
        },
      },
      {
        period: { en: "Months 10 to 12", fa: "ماه ۱۰ تا ۱۲" },
        milestone: {
          en: "Reference intervals computed, dataset and paper published",
          fa: "محاسبه‌ی بازه‌های مرجع، انتشار مجموعه‌داده و مقاله",
        },
      },
    ],
    incentives: [
      {
        en: "Named in the dataset acknowledgements",
        fa: "نام‌بردن در سپاسگزاری‌های مجموعه‌داده",
      },
      {
        en: "Early access to each quarterly batch",
        fa: "دسترسی زودهنگام به هر دسته‌ی سه‌ماهه",
      },
      {
        en: "An invitation to the protocol review meeting",
        fa: "دعوت به نشست بازبینی پروتکل",
      },
    ],
    tint: "oklch(0.62 0.17 285)",
  },

  {
    id: "fp-open-benchmark",
    title: {
      en: "An honest benchmark for cell classification",
      fa: "محکی صادق برای رده‌بندی سلول",
    },
    summary: {
      en: "A held-out test set nobody can train on, with a single evaluation protocol, so published accuracies can finally be compared.",
      fa: "یک مجموعه‌ی آزمون کنارگذاشته که کسی نمی‌تواند روی آن آموزش دهد، با یک پروتکل ارزیابی واحد، تا بالاخره بتوان دقت‌های منتشرشده را مقایسه کرد.",
    },
    description: [
      {
        en: "Papers on white blood cell classification report accuracies between 95 and 99 per cent, and almost none of them are comparable. Different splits, different class merges, different handling of the images that two experts disagreed about. The numbers are not wrong; they are answers to different questions.",
        fa: "مقاله‌های رده‌بندی گلبول سفید دقت‌هایی میان ۹۵ تا ۹۹ درصد گزارش می‌کنند و تقریباً هیچ‌کدام قابل مقایسه نیستند. تقسیم‌بندی متفاوت، ادغام رده‌های متفاوت، برخورد متفاوت با تصویرهایی که دو متخصص بر سرشان اختلاف داشته‌اند. عددها غلط نیستند؛ پاسخ پرسش‌های متفاوت‌اند.",
      },
      {
        en: "This project builds a test set that is never released with labels, publishes one protocol for using it, and runs submissions against it. The funding covers the labelling of the held-out set and two years of running the evaluation service.",
        fa: "این پروژه مجموعه‌ی آزمونی می‌سازد که هرگز با برچسب منتشر نمی‌شود، یک پروتکل واحد برای کاربردش منتشر می‌کند، و ارسال‌ها را روی آن اجرا می‌کند. تأمین مالی هزینه‌ی برچسب‌گذاری مجموعه‌ی کنارگذاشته و دو سال اجرای سرویس ارزیابی را پوشش می‌دهد.",
      },
    ],
    leadId: "a-mehregan",
    collaboratorIds: ["b-nikfar"],
    datasetIds: ["raabin-wbc", "raabin-wbc-segmentation"],
    targetAmount: 32_000,
    raisedAmount: 9_600,
    backers: 37,
    daysLeft: 68,
    nonFinancialNeeds: [
      {
        en: "A hosting partner inside the country for the evaluation service",
        fa: "یک شریک میزبانی در داخل کشور برای سرویس ارزیابی",
      },
      {
        en: "Reviewers for the evaluation protocol before it is frozen",
        fa: "داوران پروتکل ارزیابی، پیش از آن‌که قفل شود",
      },
    ],
    expectedOutput: [
      {
        en: "A labelled held-out test set of 8,000 cells, kept private",
        fa: "مجموعه‌ی آزمون کنارگذاشته‌ی برچسب‌خورده با ۸٬۰۰۰ سلول، نگه‌داشته‌شده به‌صورت خصوصی",
      },
      {
        en: "A published evaluation protocol and a public leaderboard",
        fa: "پروتکل ارزیابی منتشرشده و یک جدول رده‌بندی عمومی",
      },
    ],
    timeline: [
      {
        period: { en: "Months 1 to 4", fa: "ماه ۱ تا ۴" },
        milestone: {
          en: "Test set assembled and double labelled",
          fa: "گردآوری و برچسب‌گذاری دوگانه‌ی مجموعه‌ی آزمون",
        },
      },
      {
        period: { en: "Months 5 to 6", fa: "ماه ۵ تا ۶" },
        milestone: {
          en: "Protocol published for comment, then frozen",
          fa: "انتشار پروتکل برای نظرخواهی، سپس قفل شدن آن",
        },
      },
      {
        period: { en: "Month 7 onwards", fa: "از ماه ۷ به بعد" },
        milestone: {
          en: "Submissions open, leaderboard live",
          fa: "باز شدن ارسال‌ها، راه‌اندازی جدول رده‌بندی",
        },
      },
    ],
    incentives: [
      {
        en: "Listed as a founding supporter on the leaderboard",
        fa: "درج به‌عنوان پشتیبان بنیان‌گذار روی جدول رده‌بندی",
      },
      {
        en: "A seat in the protocol review round",
        fa: "یک جایگاه در دور بازبینی پروتکل",
      },
    ],
    tint: "oklch(0.58 0.15 240)",
  },

  {
    id: "fp-marrow-scanner",
    title: {
      en: "A shared whole-slide scanner for marrow work",
      fa: "پویشگر تمام‌لام مشترک برای کار روی مغز استخوان",
    },
    summary: {
      en: "One scanner, shared between three laboratories, so marrow collections stop being limited by who owns the hardware.",
      fa: "یک پویشگر، مشترک میان سه آزمایشگاه، تا گردآوری مغز استخوان دیگر محدود به مالک سخت‌افزار نباشد.",
    },
    description: [
      {
        en: "Bone marrow work is held back by access to a scanner, not by willingness to label. A single 40x scanner costs more than any one of the laboratories involved can justify alone, and sits idle most of the week when it is bought.",
        fa: "کار روی مغز استخوان را دسترسی به پویشگر عقب نگه داشته، نه نبود اشتیاق برای برچسب‌گذاری. یک پویشگر ۴۰ برابری تنها، گران‌تر از آن است که هر یک از آزمایشگاه‌های درگیر به‌تنهایی توجیهش کند، و وقتی هم خریده شود بیشتر روزهای هفته بی‌کار می‌ماند.",
      },
      {
        en: "Shared ownership with a published booking calendar, and a condition attached: anything scanned on it is published openly within eighteen months.",
        fa: "مالکیت مشترک با تقویم رزرو منتشرشده، و با یک شرط: هر چه روی آن پویش شود، ظرف هجده ماه به‌صورت آزاد منتشر می‌شود.",
      },
    ],
    leadId: "k-partovi",
    collaboratorIds: ["sh-vafaei"],
    datasetIds: ["bone-marrow-aspirate"],
    targetAmount: 120_000,
    raisedAmount: 94_500,
    backers: 51,
    daysLeft: 19,
    nonFinancialNeeds: [
      {
        en: "A service contract donated or discounted",
        fa: "قرارداد خدمات، اهدایی یا با تخفیف",
      },
      {
        en: "Room with stable temperature and power in a host laboratory",
        fa: "اتاقی با دما و برق پایدار در آزمایشگاه میزبان",
      },
      {
        en: "A technician for two days a week",
        fa: "یک تکنسین، دو روز در هفته",
      },
    ],
    expectedOutput: [
      {
        en: "A shared 40x scanner with an open booking calendar",
        fa: "پویشگر ۴۰ برابری مشترک با تقویم رزرو باز",
      },
      {
        en: "At least three open marrow collections in the first two years",
        fa: "دست‌کم سه مجموعه‌ی آزاد مغز استخوان در دو سال نخست",
      },
    ],
    timeline: [
      {
        period: { en: "Months 1 to 2", fa: "ماه ۱ تا ۲" },
        milestone: {
          en: "Procurement and installation",
          fa: "تدارک و نصب",
        },
      },
      {
        period: { en: "Month 3", fa: "ماه ۳" },
        milestone: {
          en: "Calibration across the three laboratories",
          fa: "کالیبراسیون میان سه آزمایشگاه",
        },
      },
      {
        period: { en: "Month 4 onwards", fa: "از ماه ۴ به بعد" },
        milestone: {
          en: "Booking opens, first collection begins",
          fa: "باز شدن رزرو، آغاز نخستین گردآوری",
        },
      },
    ],
    incentives: [
      {
        en: "Scanning time allocated to supporting institutions",
        fa: "تخصیص زمان پویش به نهادهای پشتیبان",
      },
      {
        en: "Named on the instrument and in every dataset it produces",
        fa: "درج نام روی دستگاه و در هر مجموعه‌داده‌ای که تولید می‌کند",
      },
    ],
    tint: "oklch(0.56 0.13 200)",
  },

  {
    id: "fp-field-microscopy",
    title: {
      en: "Low-cost screening in district clinics",
      fa: "غربالگری کم‌هزینه در درمانگاه‌های شهرستان",
    },
    summary: {
      en: "Take the phone-capture pilot to ten rural clinics and find out what actually breaks outside a laboratory.",
      fa: "بردن پیش‌آزمون ثبت با گوشی به ده درمانگاه روستایی و یافتن آنچه واقعاً بیرون از آزمایشگاه از کار می‌افتد.",
    },
    description: [
      {
        en: "The paired phone-and-camera pilot showed the approach is workable on a bench. A bench is not a district clinic. Lighting varies, the microscope is older, the person at the eyepiece has other work, and the network comes and goes.",
        fa: "پیش‌آزمون جفتی گوشی و دوربین نشان داد که این رویکرد روی میز آزمایشگاه شدنی است. میز آزمایشگاه، درمانگاه شهرستان نیست. نور تغییر می‌کند، میکروسکوپ قدیمی‌تر است، کسی که پشت چشمی است کار دیگری هم دارد، و شبکه می‌آید و می‌رود.",
      },
      {
        en: "Ten sites, six months, everything that fails written down and published - including the failures that are not technical.",
        fa: "ده مرکز، شش ماه، هر چه از کار بیفتد نوشته و منتشر می‌شود — از جمله شکست‌هایی که فنی نیستند.",
      },
    ],
    leadId: "m-solhjou",
    collaboratorIds: ["n-daneshvar"],
    datasetIds: ["field-smartphone-wbc"],
    targetAmount: 26_000,
    raisedAmount: 4_100,
    backers: 22,
    daysLeft: 90,
    nonFinancialNeeds: [
      {
        en: "Clinics willing to host a six-month trial",
        fa: "درمانگاه‌هایی که میزبان یک کارآزمایی شش‌ماهه شوند",
      },
      {
        en: "Phone holders that fit an older eyepiece",
        fa: "نگه‌دارنده‌ی گوشی که به چشمی قدیمی بخورد",
      },
      {
        en: "Translation of the field guide into local languages",
        fa: "ترجمه‌ی راهنمای میدانی به زبان‌های محلی",
      },
    ],
    expectedOutput: [
      {
        en: "A field dataset from ten sites, published openly",
        fa: "یک مجموعه‌داده‌ی میدانی از ده مرکز، منتشرشده به‌صورت آزاد",
      },
      {
        en: "A deployment guide, including what did not work",
        fa: "راهنمای استقرار، شامل آنچه کار نکرد",
      },
    ],
    timeline: [
      {
        period: { en: "Months 1 to 2", fa: "ماه ۱ تا ۲" },
        milestone: {
          en: "Site agreements and equipment",
          fa: "توافق با مراکز و تهیه‌ی تجهیزات",
        },
      },
      {
        period: { en: "Months 3 to 8", fa: "ماه ۳ تا ۸" },
        milestone: {
          en: "Field period, with monthly reporting",
          fa: "دوره‌ی میدانی، با گزارش ماهانه",
        },
      },
      {
        period: { en: "Month 9", fa: "ماه ۹" },
        milestone: {
          en: "Dataset and deployment guide published",
          fa: "انتشار مجموعه‌داده و راهنمای استقرار",
        },
      },
    ],
    incentives: [
      {
        en: "Monthly field reports, including the ones that go badly",
        fa: "گزارش‌های ماهانه‌ی میدانی، از جمله آن‌هایی که بد پیش می‌روند",
      },
      {
        en: "Named in the deployment guide",
        fa: "درج نام در راهنمای استقرار",
      },
    ],
    tint: "oklch(0.6 0.14 150)",
  },
];

export function getProject(id: string): FundingProject | undefined {
  return projects.find((p) => p.id === id);
}

export function projectIds(): string[] {
  return projects.map((p) => p.id);
}

export function projectsFor(researcherId: string): FundingProject[] {
  return projects.filter(
    (p) => p.leadId === researcherId || p.collaboratorIds.includes(researcherId),
  );
}

export function projectsForDataset(datasetId: string): FundingProject[] {
  return projects.filter((project) => project.datasetIds.includes(datasetId));
}
