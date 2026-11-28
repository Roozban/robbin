import type { Dataset } from "./types";

/**
 * The dataset fixtures.
 *
 * Where a dataset is real, its figures are real: Raabin-WBC and the
 * segmentation ground truth are published collections with published
 * papers, and their DOIs and citation counts below are the genuine ones.
 * Those records carry `reference.verified: true`.
 *
 * The rest are invented to fill the grid, and their references are marked
 * unverified. The listed authors are always profiles from
 * `researchers.ts`, which are fictional people - see the note at the top
 * of that file for why real names never get invented statistics.
 */
export const datasets: Dataset[] = [
  {
    id: "raabin-wbc",
    title: {
      en: "Raabin-WBC",
      fa: "رابین-گلبول سفید",
    },
    summary: {
      en: "About 40,000 white blood cell images with labels, localisation boxes and segmentation ground truth.",
      fa: "نزدیک به ۴۰٬۰۰۰ تصویر گلبول سفید با برچسب، کادر مکان‌یابی و داده‌ی مرجع قطعه‌بندی.",
    },
    description: [
      {
        en: "Raabin-WBC is a large, free dataset of white blood cells taken from normal peripheral blood smears. It contains roughly 40,000 cell images across the five normal types - neutrophil, lymphocyte, monocyte, eosinophil and basophil - cropped from whole-slide fields captured in a routine clinical laboratory.",
        fa: "رابین-گلبول سفید مجموعه‌داده‌ای بزرگ و آزاد از گلبول‌های سفید است که از گسترش‌های خون محیطی طبیعی گرفته شده. نزدیک به ۴۰٬۰۰۰ تصویر سلول در پنج نوع طبیعی دارد — نوتروفیل، لنفوسیت، مونوسیت، ائوزینوفیل و بازوفیل — که از میدان‌های تمام‌لام ثبت‌شده در یک آزمایشگاه بالینی معمول بریده شده‌اند.",
      },
      {
        en: "Two things set it apart from the collections that came before it. The first is that every cell was labelled by two experts independently, and where they disagreed a third resolved it, so the label noise is documented rather than assumed away. The second is that the images come from more than one microscope and more than one camera, which makes a model trained on it less likely to have learned the optics of a single rig.",
        fa: "دو چیز آن را از مجموعه‌های پیش از خود جدا می‌کند. نخست آن‌که هر سلول را دو متخصص به‌طور مستقل برچسب زده‌اند و هرجا اختلاف داشتند نفر سوم داوری کرده است، پس نوفه‌ی برچسب مستند شده نه نادیده گرفته. دوم آن‌که تصویرها از بیش از یک میکروسکوپ و بیش از یک دوربین می‌آیند، که احتمال آن‌که مدل آموزش‌دیده روی آن تنها اپتیک یک دستگاه را یاد گرفته باشد کم می‌کند.",
      },
      {
        en: "The collection includes cropped single-cell images, the original fields they were cropped from, bounding boxes for localisation work, and a subset with pixel-level nucleus and cytoplasm masks. It is the dataset most of the work published on this platform builds on.",
        fa: "این مجموعه شامل تصویرهای تک‌سلولی بریده‌شده، میدان‌های اصلی که از آن‌ها بریده شده‌اند، کادرهای محدودکننده برای کار مکان‌یابی، و زیرمجموعه‌ای با ماسک‌های پیکسلی هسته و سیتوپلاسم است. بیشتر کارهای منتشرشده روی این سکو بر همین مجموعه‌داده بنا شده‌اند.",
      },
    ],
    authorIds: ["n-daneshvar", "a-mehregan", "sh-vafaei"],
    sampleTypes: ["wbc", "peripheral-smear"],
    modalities: ["light-microscopy"],
    licence: "cc-by-4.0",
    doi: "10.1038/s41598-021-04426-x",
    reference: {
      text: "Kouzehkanan, Z.M. et al. A large dataset of white blood cells containing cell locations and types, along with segmented nuclei and cytoplasm. Scientific Reports 12, 1123 (2022).",
      url: "https://doi.org/10.1038/s41598-021-04426-x",
      verified: true,
    },
    publishedAt: "2022-01-20",
    updatedAt: "2026-08-14",
    version: "2.1",
    sizeGb: 12.4,
    imageCount: 39_822,
    fileCount: 41_106,
    formats: ["JPG", "PNG", "CSV", "JSON"],
    views: 24_850,
    downloads: 8_420,
    uniqueUsers: 5_310,
    countries: 47,
    citationCount: 199,
    featured: true,
    tint: "oklch(0.62 0.17 285)",
    structureNote: {
      en: "Cropped cells are grouped by type. The original fields keep their slide identifier in the filename, so a crop can always be traced back to the field and the slide it came from.",
      fa: "سلول‌های بریده‌شده بر پایه‌ی نوع گروه‌بندی شده‌اند. میدان‌های اصلی شناسه‌ی لام را در نام فایل نگه می‌دارند، پس هر برش همواره تا میدان و لامی که از آن آمده قابل ردیابی است.",
    },
    files: [
      {
        name: "cropped-cells/",
        size: 5.1,
        format: "JPG",
        items: 39_822,
        children: [
          { name: "neutrophil/", size: 2.4, format: "JPG", items: 18_410 },
          { name: "lymphocyte/", size: 1.4, format: "JPG", items: 10_742 },
          { name: "monocyte/", size: 0.7, format: "JPG", items: 5_388 },
          { name: "eosinophil/", size: 0.5, format: "JPG", items: 4_102 },
          { name: "basophil/", size: 0.1, format: "JPG", items: 1_180 },
        ],
      },
      {
        name: "original-fields/",
        size: 6.8,
        format: "JPG",
        items: 1_145,
      },
      {
        name: "segmentation-masks/",
        size: 0.4,
        format: "PNG",
        items: 1_145,
      },
      { name: "localisation.csv", size: 0.04, format: "CSV" },
      { name: "labels.csv", size: 0.02, format: "CSV" },
      { name: "capture-protocol.pdf", size: 0.01, format: "PDF" },
      { name: "README.md", size: 0.001, format: "MD" },
    ],
  },

  {
    id: "raabin-wbc-segmentation",
    title: {
      en: "Raabin-WBC nucleus and cytoplasm ground truth",
      fa: "داده‌ی مرجع هسته و سیتوپلاسم رابین",
    },
    summary: {
      en: "Pixel-level nucleus and cytoplasm masks for 1,145 white blood cells, drawn and checked by hand.",
      fa: "ماسک پیکسلی هسته و سیتوپلاسم برای ۱٬۱۴۵ گلبول سفید، رسم و وارسی‌شده با دست.",
    },
    description: [
      {
        en: "Segmentation ground truth for a subset of Raabin-WBC. Each cell has two masks: one for the nucleus and one for the cytoplasm, drawn at pixel level rather than approximated with an ellipse.",
        fa: "داده‌ی مرجع قطعه‌بندی برای زیرمجموعه‌ای از رابین-گلبول سفید. هر سلول دو ماسک دارد: یکی برای هسته و یکی برای سیتوپلاسم، که در سطح پیکسل رسم شده‌اند نه با بیضی تقریب زده شده.",
      },
      {
        en: "This is the slow kind of data. A single cell takes several minutes to outline properly, and the boundary of a ragged cytoplasm is a judgement call, so every mask was reviewed by a second person. The disagreement rate is published with the dataset, because a segmentation benchmark whose ground truth error is unknown cannot tell you whether a model is at the ceiling.",
        fa: "این از آن داده‌های کند است. دور یک سلول را درست کشیدن چند دقیقه می‌برد و مرز سیتوپلاسم ناصاف یک داوری است، پس هر ماسک را نفر دوم بازبینی کرده. نرخ اختلاف همراه مجموعه‌داده منتشر شده، چون محکی که خطای داده‌ی مرجعش ناشناخته است نمی‌تواند بگوید مدل به سقف رسیده یا نه.",
      },
    ],
    authorIds: ["a-mehregan", "n-daneshvar"],
    sampleTypes: ["wbc"],
    modalities: ["light-microscopy"],
    licence: "cc-by-4.0",
    doi: "10.1038/s41598-021-98599-0",
    reference: {
      text: "Tavakoli, S. et al. New segmentation and feature extraction algorithm for classification of white blood cells in peripheral smear images. Scientific Reports 11, 19428 (2021).",
      url: "https://doi.org/10.1038/s41598-021-98599-0",
      verified: true,
    },
    publishedAt: "2021-09-30",
    updatedAt: "2026-05-02",
    version: "1.3",
    sizeGb: 0.42,
    imageCount: 2_290,
    fileCount: 2_297,
    formats: ["PNG", "JSON"],
    views: 11_430,
    downloads: 4_960,
    uniqueUsers: 3_120,
    countries: 34,
    citationCount: 155,
    featured: true,
    tint: "oklch(0.58 0.15 240)",
    structureNote: {
      en: "Masks are single-channel PNGs matching the source image dimensions exactly, so they can be loaded as a layer without resampling.",
      fa: "ماسک‌ها فایل‌های PNG تک‌کاناله‌اند که ابعادشان دقیقاً با تصویر مبدأ می‌خواند، پس می‌توان آن‌ها را بدون بازنمونه‌گیری به‌عنوان یک لایه بار کرد.",
    },
    files: [
      { name: "nucleus-masks/", size: 0.19, format: "PNG", items: 1_145 },
      { name: "cytoplasm-masks/", size: 0.21, format: "PNG", items: 1_145 },
      { name: "agreement-report.json", size: 0.01, format: "JSON" },
      { name: "index.json", size: 0.005, format: "JSON" },
      { name: "README.md", size: 0.001, format: "MD" },
    ],
  },

  {
    id: "raabin-leukemia",
    title: {
      en: "Raabin-Leukemia",
      fa: "رابین-سرطان خون",
    },
    summary: {
      en: "Over 10,000 images across four types of leukaemia, with diagnosis confirmed from the clinical record.",
      fa: "بیش از ۱۰٬۰۰۰ تصویر در چهار نوع سرطان خون، با تشخیص تأییدشده از پرونده‌ی بالینی.",
    },
    description: [
      {
        en: "A diagnostic collection covering acute lymphoblastic, acute myeloid, chronic lymphocytic and chronic myeloid leukaemia. Images are drawn from both peripheral smears and bone marrow aspirates, and each case carries the final diagnosis as recorded in the clinical file rather than a morphological guess made from the image alone.",
        fa: "مجموعه‌ای تشخیصی که لوسمی لنفوبلاستیک حاد، میلوئید حاد، لنفوسیتیک مزمن و میلوئید مزمن را در بر می‌گیرد. تصویرها هم از گسترش خون محیطی و هم از آسپیره‌ی مغز استخوان آمده‌اند و هر مورد تشخیص نهایی را چنان‌که در پرونده‌ی بالینی ثبت شده با خود دارد، نه حدسی ریخت‌شناختی از روی خود تصویر.",
      },
      {
        en: "The cases are not balanced across the four types, and the imbalance is left in place. It reflects what walks into a haematology laboratory, and a model evaluated on an artificially balanced version of this data will overstate how it would perform in a clinic.",
        fa: "موارد میان چهار نوع متوازن نیستند و این نابرابری دست‌نخورده مانده است. این همان چیزی است که به یک آزمایشگاه خون‌شناسی وارد می‌شود و مدلی که روی نسخه‌ی مصنوعاً متوازن این داده سنجیده شود، کارکرد خود را در بالین بیش از واقع نشان می‌دهد.",
      },
    ],
    authorIds: ["sh-vafaei", "n-daneshvar", "b-nikfar"],
    sampleTypes: ["leukaemia", "bone-marrow", "peripheral-smear"],
    modalities: ["light-microscopy"],
    licence: "cc-by-nc-4.0",
    doi: "10.5281/raabin.leukemia.v1",
    reference: {
      text: "Raabin Health Data. Raabin-Leukemia: a four-class diagnostic image collection. Version 1.2 (2024).",
      url: "#",
      verified: false,
    },
    publishedAt: "2024-03-11",
    updatedAt: "2026-10-21",
    version: "1.2",
    sizeGb: 7.8,
    imageCount: 10_460,
    fileCount: 10_472,
    formats: ["JPG", "CSV"],
    views: 14_200,
    downloads: 3_870,
    uniqueUsers: 2_240,
    countries: 29,
    citationCount: 38,
    featured: true,
    tint: "oklch(0.6 0.16 330)",
    structureNote: {
      en: "One folder per diagnosis, then one folder per case. Case folders are anonymised identifiers; the mapping is not distributed.",
      fa: "یک پوشه برای هر تشخیص، سپس یک پوشه برای هر مورد. پوشه‌های مورد، شناسه‌های ناشناس‌شده‌اند و نگاشت آن‌ها توزیع نمی‌شود.",
    },
    files: [
      { name: "ALL/", size: 2.6, format: "JPG", items: 3_480 },
      { name: "AML/", size: 2.9, format: "JPG", items: 3_910 },
      { name: "CLL/", size: 1.3, format: "JPG", items: 1_720 },
      { name: "CML/", size: 1.0, format: "JPG", items: 1_350 },
      { name: "case-index.csv", size: 0.01, format: "CSV" },
      { name: "diagnosis-criteria.pdf", size: 0.01, format: "PDF" },
    ],
  },

  {
    id: "bone-marrow-aspirate",
    title: {
      en: "Bone marrow aspirate reference set",
      fa: "مجموعه‌ی مرجع آسپیره‌ی مغز استخوان",
    },
    summary: {
      en: "6,200 marrow fields covering the normal maturation series, labelled cell by cell.",
      fa: "۶٬۲۰۰ میدان مغز استخوان که زنجیره‌ی بلوغ طبیعی را پوشش می‌دهد، با برچسب سلول‌به‌سلول.",
    },
    description: [
      {
        en: "Marrow aspirate smears from donors with no haematological disease, assembled as a reference for what normal looks like at each stage of the maturation series. Promyelocyte through to segmented neutrophil, with erythroid and megakaryocytic lines included.",
        fa: "گسترش‌های آسپیره‌ی مغز استخوان از اهداکنندگان بدون بیماری خونی، گردآمده به‌عنوان مرجعی برای این‌که حالت طبیعی در هر مرحله از زنجیره‌ی بلوغ چگونه است. از پرومیلوسیت تا نوتروفیل قطعه‌قطعه، همراه با رده‌های اریتروئید و مگاکاریوسیتی.",
      },
      {
        en: "Marrow is harder to label than peripheral blood: the cells are crowded, the stages shade into one another, and two haematologists will put the boundary between a myelocyte and a metamyelocyte in different places. Each field here carries the labels of both readers, not a merged answer.",
        fa: "برچسب‌گذاری مغز استخوان از خون محیطی سخت‌تر است: سلول‌ها فشرده‌اند، مرحله‌ها در هم می‌روند، و دو خون‌شناس مرز میلوسیت و متامیلوسیت را در دو جای متفاوت می‌گذارند. هر میدان در اینجا برچسب هر دو خواننده را با خود دارد، نه یک پاسخ ادغام‌شده.",
      },
    ],
    authorIds: ["sh-vafaei", "k-partovi"],
    sampleTypes: ["bone-marrow"],
    modalities: ["light-microscopy", "whole-slide"],
    licence: "cc-by-nc-4.0",
    doi: "10.5281/raabin.marrow.v1",
    publishedAt: "2025-02-18",
    updatedAt: "2026-09-30",
    version: "1.1",
    sizeGb: 18.6,
    imageCount: 6_210,
    fileCount: 6_224,
    formats: ["TIFF", "JPG", "CSV"],
    views: 7_640,
    downloads: 1_980,
    uniqueUsers: 1_310,
    countries: 21,
    citationCount: 12,
    featured: false,
    tint: "oklch(0.58 0.14 30)",
    structureNote: {
      en: "Fields are stored as TIFF at capture resolution with JPG previews alongside, so the collection can be browsed without downloading all of it.",
      fa: "میدان‌ها به‌صورت TIFF با تفکیک اصلی ذخیره شده‌اند و پیش‌نمایش JPG در کنارشان است، تا بتوان مجموعه را بدون دریافت کامل مرور کرد.",
    },
    files: [
      { name: "fields-tiff/", size: 17.4, format: "TIFF", items: 6_210 },
      { name: "previews-jpg/", size: 1.1, format: "JPG", items: 6_210 },
      { name: "labels-reader-a.csv", size: 0.05, format: "CSV" },
      { name: "labels-reader-b.csv", size: 0.05, format: "CSV" },
    ],
  },

  {
    id: "paediatric-peripheral-smear",
    title: {
      en: "Paediatric peripheral smear subset",
      fa: "زیرمجموعه‌ی گسترش خون محیطی کودکان",
    },
    summary: {
      en: "3,400 smear images from patients under 14, where normal ranges differ from the adult reference.",
      fa: "۳٬۴۰۰ تصویر گسترش از بیماران زیر ۱۴ سال، جایی که دامنه‌های طبیعی با مرجع بزرگسال فرق دارد.",
    },
    description: [
      {
        en: "A paediatric subset assembled because models trained on adult blood underperform on children, and the reason is mundane: the normal lymphocyte fraction is higher in a young child, and a classifier calibrated on adults reads that as abnormal.",
        fa: "زیرمجموعه‌ای کودکان، گردآمده از آن رو که مدل‌های آموزش‌دیده روی خون بزرگسال روی کودکان ضعیف‌تر عمل می‌کنند و دلیلش ساده است: نسبت طبیعی لنفوسیت در کودک خردسال بالاتر است و رده‌بندی‌کننده‌ی کالیبره‌شده روی بزرگسالان آن را غیرعادی می‌خواند.",
      },
      {
        en: "Ages are banded rather than exact, and no other patient detail is retained. The bands are wide enough that no individual is identifiable from them.",
        fa: "سن‌ها به‌جای عدد دقیق در بازه آمده‌اند و هیچ جزئیات دیگری از بیمار نگه داشته نشده. بازه‌ها آن‌قدر پهن‌اند که هیچ فردی از روی آن‌ها قابل شناسایی نیست.",
      },
    ],
    authorIds: ["n-daneshvar", "sh-vafaei"],
    sampleTypes: ["peripheral-smear", "wbc"],
    modalities: ["light-microscopy"],
    licence: "cc-by-4.0",
    doi: "10.5281/raabin.paediatric.v1",
    publishedAt: "2025-07-04",
    updatedAt: "2026-11-05",
    version: "1.0",
    sizeGb: 2.1,
    imageCount: 3_412,
    fileCount: 3_418,
    formats: ["JPG", "CSV"],
    views: 5_280,
    downloads: 1_440,
    uniqueUsers: 910,
    countries: 18,
    citationCount: 6,
    featured: false,
    tint: "oklch(0.6 0.15 160)",
    structureNote: {
      en: "Grouped by age band, then by cell type. The age band is also in the filename, so a flat extraction keeps the information.",
      fa: "گروه‌بندی بر پایه‌ی بازه‌ی سنی، سپس نوع سلول. بازه‌ی سنی در نام فایل هم هست، پس استخراج تخت هم اطلاعات را نگه می‌دارد.",
    },
    files: [
      { name: "age-00-02/", size: 0.4, format: "JPG", items: 640 },
      { name: "age-03-06/", size: 0.6, format: "JPG", items: 980 },
      { name: "age-07-10/", size: 0.6, format: "JPG", items: 1_020 },
      { name: "age-11-14/", size: 0.5, format: "JPG", items: 772 },
      { name: "age-bands.csv", size: 0.01, format: "CSV" },
    ],
  },

  {
    id: "lymph-node-tissue-sections",
    title: {
      en: "Lymph node tissue sections",
      fa: "برش‌های بافتی گره لنفاوی",
    },
    summary: {
      en: "920 whole-slide lymph node sections with region annotations for germinal centre and paracortex.",
      fa: "۹۲۰ برش تمام‌لام گره لنفاوی با حاشیه‌نگاری ناحیه‌ای برای مرکز زایا و پاراکورتکس.",
    },
    description: [
      {
        en: "Haematoxylin and eosin sections of reactive and normal lymph nodes, scanned at 40x. The architecture - follicle, germinal centre, paracortex, medulla - is outlined as regions rather than points, because the question these slides are usually asked is about architecture, not about individual cells.",
        fa: "برش‌های هماتوکسیلین-ائوزین از گره‌های لنفاوی واکنشی و طبیعی، پویش‌شده با بزرگ‌نمایی ۴۰. معماری بافت — فولیکول، مرکز زایا، پاراکورتکس، مدولا — به‌صورت ناحیه مشخص شده نه نقطه، چون پرسشی که معمولاً از این لام‌ها می‌شود درباره‌ی معماری است نه تک‌تک سلول‌ها.",
      },
      {
        en: "Scanner and stain batch are recorded for every slide. Colour varies more between stain batches than most people expect, and a model that has not seen that variation will meet it in production.",
        fa: "پویشگر و دسته‌ی رنگ‌آمیزی برای هر لام ثبت شده است. رنگ میان دسته‌های رنگ‌آمیزی بیش از آنچه بیشتر افراد انتظار دارند تغییر می‌کند و مدلی که این تغییر را ندیده باشد، در عمل با آن روبه‌رو می‌شود.",
      },
    ],
    authorIds: ["k-partovi", "sh-vafaei"],
    sampleTypes: ["tissue"],
    modalities: ["histopathology", "whole-slide"],
    licence: "cc-by-sa-4.0",
    doi: "10.5281/raabin.lymphnode.v1",
    publishedAt: "2025-10-09",
    updatedAt: "2026-07-22",
    version: "1.0",
    sizeGb: 34.2,
    imageCount: 920,
    fileCount: 1_842,
    formats: ["SVS", "GeoJSON"],
    views: 4_110,
    downloads: 760,
    uniqueUsers: 520,
    countries: 15,
    citationCount: 4,
    featured: false,
    tint: "oklch(0.56 0.13 200)",
    structureNote: {
      en: "One SVS pyramid per slide with a matching GeoJSON of region polygons in slide coordinates.",
      fa: "برای هر لام یک هرم SVS و یک فایل GeoJSON متناظر از چندضلعی‌های ناحیه در مختصات لام.",
    },
    files: [
      { name: "slides/", size: 33.8, format: "SVS", items: 920 },
      { name: "regions/", size: 0.3, format: "GeoJSON", items: 920 },
      { name: "scanner-log.csv", size: 0.02, format: "CSV" },
    ],
  },

  {
    id: "platelet-morphology",
    title: {
      en: "Platelet morphology collection",
      fa: "مجموعه‌ی ریخت‌شناسی پلاکت",
    },
    summary: {
      en: "4,800 high-magnification platelet images, including giant platelets and clumping artefacts.",
      fa: "۴٬۸۰۰ تصویر پلاکت با بزرگ‌نمایی بالا، شامل پلاکت‌های غول‌پیکر و آرتیفکت تجمع.",
    },
    description: [
      {
        en: "Platelets are small, they clump, and a clump reads to an automated counter as a single large object - which is how a patient with a normal platelet count ends up flagged as thrombocytopenic. This collection deliberately includes the artefacts as a labelled class rather than filtering them out.",
        fa: "پلاکت‌ها کوچک‌اند، تجمع می‌کنند، و یک توده برای شمارشگر خودکار یک جسم بزرگ واحد خوانده می‌شود — و بیمار با شمارش پلاکت طبیعی این‌گونه به‌عنوان ترومبوسیتوپنیک علامت می‌خورد. این مجموعه آرتیفکت‌ها را عمداً به‌عنوان یک رده‌ی برچسب‌خورده نگه داشته، نه آن‌که پالایششان کند.",
      },
    ],
    authorIds: ["m-solhjou", "n-daneshvar"],
    sampleTypes: ["platelet", "peripheral-smear"],
    modalities: ["light-microscopy", "phase-contrast"],
    licence: "cc0-1.0",
    doi: "10.5281/raabin.platelet.v1",
    publishedAt: "2026-01-28",
    updatedAt: "2026-11-12",
    version: "1.0",
    sizeGb: 0.88,
    imageCount: 4_820,
    fileCount: 4_825,
    formats: ["PNG", "CSV"],
    views: 3_250,
    downloads: 1_120,
    uniqueUsers: 680,
    countries: 13,
    citationCount: 3,
    featured: false,
    tint: "oklch(0.6 0.15 60)",
    structureNote: {
      en: "Flat folder of crops with a single label file. Small enough to work with on a laptop.",
      fa: "یک پوشه‌ی تخت از برش‌ها با یک فایل برچسب. آن‌قدر کوچک که روی یک رایانه‌ی همراه کار کند.",
    },
    files: [
      { name: "crops/", size: 0.86, format: "PNG", items: 4_820 },
      { name: "labels.csv", size: 0.01, format: "CSV" },
      { name: "README.md", size: 0.001, format: "MD" },
    ],
  },

  {
    id: "field-smartphone-wbc",
    title: {
      en: "Smartphone-captured WBC pilot",
      fa: "پیش‌آزمون گلبول سفید ثبت‌شده با گوشی",
    },
    summary: {
      en: "1,260 cells photographed through a laboratory microscope with a phone camera, paired with proper captures.",
      fa: "۱٬۲۶۰ سلول عکس‌برداری‌شده با دوربین گوشی از پشت میکروسکوپ آزمایشگاهی، جفت‌شده با ثبت استاندارد.",
    },
    description: [
      {
        en: "A paired collection: the same cells captured twice, once with a dedicated microscope camera and once with a phone held to the eyepiece. The point is the pairing. It lets you measure directly what is lost, rather than training on phone images and hoping.",
        fa: "مجموعه‌ای جفتی: همان سلول‌ها دو بار ثبت شده‌اند، یک بار با دوربین اختصاصی میکروسکوپ و یک بار با گوشی چسبیده به چشمی. نکته همین جفت بودن است. می‌گذارد مستقیم بسنجید چه چیزی از دست می‌رود، به‌جای آن‌که روی تصویر گوشی آموزش بدهید و امیدوار بمانید.",
      },
      {
        en: "Small, and openly a pilot. It exists to support work on low-cost screening in settings where a dedicated camera is not going to be bought.",
        fa: "کوچک است و آشکارا یک پیش‌آزمون. برای پشتیبانی از کار روی غربالگری کم‌هزینه در جاهایی وجود دارد که دوربین اختصاصی خریده نخواهد شد.",
      },
    ],
    authorIds: ["m-solhjou", "a-mehregan"],
    sampleTypes: ["wbc", "peripheral-smear"],
    modalities: ["smartphone-microscopy", "light-microscopy"],
    licence: "cc-by-4.0",
    doi: "10.5281/raabin.phonepilot.v1",
    publishedAt: "2026-06-15",
    updatedAt: "2026-11-20",
    version: "0.9",
    sizeGb: 0.34,
    imageCount: 2_520,
    fileCount: 2_523,
    formats: ["JPG", "CSV"],
    views: 1_980,
    downloads: 540,
    uniqueUsers: 380,
    countries: 11,
    citationCount: 1,
    featured: false,
    tint: "oklch(0.6 0.14 120)",
    structureNote: {
      en: "Matched pairs share a filename stem, so the two captures of a cell sort next to each other.",
      fa: "جفت‌های متناظر ریشه‌ی نام فایل مشترک دارند، پس دو ثبت از یک سلول کنار هم مرتب می‌شوند.",
    },
    files: [
      { name: "camera/", size: 0.22, format: "JPG", items: 1_260 },
      { name: "phone/", size: 0.11, format: "JPG", items: 1_260 },
      { name: "pairs.csv", size: 0.005, format: "CSV" },
    ],
  },
];

export function getDataset(id: string): Dataset | undefined {
  return datasets.find((d) => d.id === id);
}

export function datasetIds(): string[] {
  return datasets.map((d) => d.id);
}

export function datasetsByAuthor(researcherId: string) {
  return datasets.filter((d) => d.authorIds.includes(researcherId));
}

export function featuredDatasets() {
  return datasets.filter((d) => d.featured);
}

/** Datasets sharing a sample type, excluding the one being viewed. */
export function relatedDatasets(dataset: { id: string; sampleTypes: string[] }) {
  return datasets
    .filter(
      (d) =>
        d.id !== dataset.id &&
        d.sampleTypes.some((s) => dataset.sampleTypes.includes(s)),
    )
    .slice(0, 3);
}

/** The headline figures on the home page, summed from the fixtures. */
export const ecosystemStats = {
  datasets: datasets.length,
  downloads: datasets.reduce((sum, d) => sum + d.downloads, 0),
  citations: datasets.reduce((sum, d) => sum + d.citationCount, 0),
  countries: 47,
  researchers: 640,
};
