import type { Dictionary } from "./strings";

/**
 * The Persian dictionary.
 *
 * Typed as `Dictionary`, so it has to answer every key the English one has.
 * Drop a key and the build fails - which is the point: a half-translated
 * interface that silently falls back to English is worse than no Persian
 * at all, because nobody notices it is broken.
 *
 * Numbers inside these strings come through the formatter in `format.ts`,
 * so they arrive already in Persian digits.
 */
export const fa: Dictionary = {
  app: {
    name: "داده‌های سلامت رابین",
    short: "رابین",
    tagline: "مجموعه‌داده‌های تصویری پزشکی، آزاد برای پژوهش.",
    previewBadge: "پیش‌نمایش — داده‌ی نمونه",
    previewBadgeTitle:
      "این یک پیش‌نمایش طراحی است. همه‌ی عددها و پروفایل‌های آن داده‌ی نمونه است، نه یک پایگاه‌داده‌ی واقعی.",
  },

  nav: {
    home: "خانه",
    datasets: "مجموعه‌داده‌ها",
    annotate: "یاخته",
    funding: "تأمین مالی",
    about: "درباره",
    publish: "انتشار مجموعه‌داده",
    login: "ورود",
    register: "ساخت حساب",
    menu: "فهرست",
    language: "زبان",
    otherLanguage: "English",
  },

  footer: {
    product: "سکو",
    resources: "منابع",
    organisation: "سازمان",
    docs: "مستندات",
    licences: "مجوزها",
    terms: "شرایط استفاده",
    privacy: "حریم خصوصی",
    contact: "تماس",
    team: "تیم",
    rights:
      "داده‌های سلامت رابین. هر مجموعه‌داده با مجوز خودش منتشر می‌شود.",
    poweredBy: "قدرت‌گرفته از نیماد",
    blurb:
      "سکویی برای انتشار داده‌ی تصویری پزشکی: مجموعه‌داده، خاستگاه، سابقه‌ی استناد و حاشیه‌نگاری، یک‌جا.",
  },

  home: {
    heroEyebrow: "داده‌ی تصویربرداری پزشکی، آزاد",
    heroTitle: "مجموعه‌داده‌های تصویری پزشکی را منتشر کنید، بیابید و استناد دهید.",
    heroBody:
      "رابین میزبان داده‌ی برچسب‌خورده‌ی میکروسکوپی و بالینی برای پژوهشگران است. هر مجموعه‌داده مجوز، شناسه‌ی دیجیتال و مقاله‌هایی که به آن استناد کرده‌اند را با خود دارد، تا کاری که بر پایه‌اش ساخته می‌شود قابل ردیابی بماند.",
    heroPrimary: "مرور مجموعه‌داده‌ها",
    heroSecondary: "انتشار داده‌ی شما",
    statsTitle: "زیست‌بوم تا امروز",
    statsNote: "عددهای نمایش‌داده‌شده نمونه‌اند.",
    statDatasets: "مجموعه‌داده",
    statDownloads: "دریافت",
    statCitations: "استناد",
    statCountries: "کشور",
    statResearchers: "پژوهشگر",
    featuredTitle: "مجموعه‌داده‌های برگزیده",
    featuredBody: "پرکاربردترین مجموعه‌ها نزد جامعه‌ی پژوهشی.",
    featuredAll: "دیدن همه‌ی مجموعه‌داده‌ها",
    publishTitle: "داده‌ای دارید که ارزش هم‌رسانی دارد؟",
    publishBody:
      "انتشار در رابین به مجموعه‌داده‌ی شما یک شناسه‌ی دیجیتال، مجوزی به انتخاب خودتان، آمار دریافت، و سابقه‌ی استنادی می‌دهد که در ادبیات علمی دنبالش می‌کند.",
    publishCta: "شروع ارسال",
    publishPoint1: "شناسه‌ی دیجیتال دائمی و سابقه‌ی استناد",
    publishPoint2: "مجوز به انتخاب شما، با زبان روشن",
    publishPoint3: "آمار دریافت و گستره‌ی استفاده، قابل ارجاع",
    yakhteEyebrow: "بخشی از همین سکو",
    yakhteTitle: "یاخته — آنچه را دریافت می‌کنید حاشیه‌نگاری کنید",
    yakhteBody:
      "یاخته ابزار حاشیه‌نگاری‌ای است که در کنار رابین ساخته شده. سلول‌ها را برچسب بزنید، ناحیه بکشید، با همکاران کار کنید، و حاشیه‌نگاری‌ها را کنار خود تصویرها بیرون بدهید. از هر صفحه‌ی مجموعه‌داده بازش کنید، یا جداگانه به کارش ببرید.",
    yakhteCta: "باز کردن یاخته",
    yakhtePoint1: "حاشیه‌نگاری دایره، کادر، پیکان و آزاد",
    yakhtePoint2: "پروژه‌های مشترک با سطح دسترسی برای هر همکار",
    yakhtePoint3: "خروجی JSON یا تصویر یکپارچه",
    activityTitle: "فعالیت اخیر",
    activityBody:
      "خوراکی نمونه از انتشارها و به‌روزرسانی‌ها، برگرفته از مجموعه‌های پیش‌نمایش. سابقه‌ی زنده نیست.",
    activityUpdated: "یک مجموعه‌داده را به‌روزرسانی کرد",
    activityPublished: "یک مجموعه‌داده منتشر کرد",
    rankingTitle: "پردریافت‌ترین‌ها",
    rankingBody: "رتبه‌بندی‌شده از مجموعه‌های نمونه.",
  },

  datasets: {
    title: "مجموعه‌داده‌ها",
    subtitle:
      "مجموعه‌های تصویری پزشکی برچسب‌خورده، آزاد برای دریافت و استناد.",
    search: "جست‌وجوی مجموعه‌داده، پدیدآور، نوع نمونه",
    searchLabel: "جست‌وجو",
    filters: "پالایه‌ها",
    clearFilters: "پاک کردن همه",
    filterSampleType: "نوع نمونه",
    filterModality: "روش تصویربرداری",
    filterLicence: "مجوز",
    filterSize: "اندازه",
    sortBy: "ترتیب",
    sortPopular: "پردریافت‌ترین",
    sortRecent: "تازه‌ترین به‌روزرسانی",
    sortCited: "پراستنادترین",
    sortSizeDesc: "بزرگ‌ترین",
    sortTitle: "عنوان",
    resultCount: (n: number) => `${n} مجموعه‌داده`,
    emptyTitle: "هیچ مجموعه‌داده‌ای با این پالایه‌ها نمی‌خواند.",
    emptyBody: "یک پالایه را بردارید، یا عبارت کلی‌تری جست‌وجو کنید.",
    emptyAction: "پاک کردن همه‌ی پالایه‌ها",
    updated: (ago: string) => `به‌روزرسانی ${ago}`,
    files: (n: number) => `${n} فایل`,
    downloads: "دریافت",
    sizeUnder1: "کمتر از ۱ گیگابایت",
    size1to10: "۱ تا ۱۰ گیگابایت",
    sizeOver10: "بیش از ۱۰ گیگابایت",
    showFilters: "پالایه‌ها",
  },

  dataset: {
    by: "از",
    download: "دریافت",
    cite: "استناد",
    openInYakhte: "باز کردن در یاخته",
    openInYakhteHint:
      "این مجموعه را در میز کار حاشیه‌نگاری یاخته بار می‌کند.",
    statViews: "بازدید",
    statDownloads: "دریافت",
    statUniqueUsers: "کاربر یکتا",
    statCountries: "کشور",
    statCitations: "استناد",
    statUpdated: "آخرین به‌روزرسانی",
    tabOverview: "نمای کلی",
    tabFiles: "فایل‌ها",
    tabCitations: "استنادها",
    tabDiscussion: "گفت‌وگو",
    about: "درباره‌ی این مجموعه‌داده",
    howToCite: "شیوه‌ی استناد",
    howToCiteBody:
      "اگر این مجموعه‌داده به کار شما کمک کرد، لطفاً به مقاله‌ی زیر استناد کنید. شناسه‌ی دیجیتال به مقاله‌ی منتشرشده می‌رسد.",
    copyCitation: "رونوشت استناد",
    copied: "استناد رونوشت شد.",
    structure: "ساختار مجموعه‌داده",
    structureBody: "چیدمان بایگانی پس از باز شدن.",
    filesBody: "کل بایگانی را بگیرید، یا تنها یک پوشه را.",
    fileName: "نام",
    fileSize: "اندازه",
    fileFormat: "قالب",
    fileItems: "اقلام",
    citationsBody: (n: number) =>
      `${n} انتشار نمایه‌شده بر پایه‌ی این داده ساخته شده‌اند.`,
    citationsShown: (n: number, total: number) =>
      `نمایش ${n} از ${total}.`,
    discussionEmpty: "هنوز گفت‌وگویی نیست.",
    discussionBody:
      "پرسش‌ها درباره‌ی شیوه‌ی برچسب‌گذاری، چیدمان ثبت تصویر یا مجوز، اینجا می‌آیند.",
    discussionDisabled: "گفت‌وگو با فعال شدن حساب‌ها باز می‌شود.",
    metadata: "مشخصات مجموعه‌داده",
    metaDoi: "شناسه‌ی دیجیتال",
    metaLicence: "مجوز",
    metaPublished: "انتشار",
    metaUpdated: "به‌روزرسانی",
    metaSize: "حجم کل",
    metaFormat: "قالب",
    metaVersion: "نسخه",
    metaSampleType: "نوع نمونه",
    metaModality: "روش تصویربرداری",
    metaImages: "تصویر",
    authorsTitle: "پدیدآورندگان",
    relatedTitle: "مجموعه‌داده‌های مرتبط",
    downloadPreview:
      "دریافت در این پیش‌نمایش خاموش است. چیزی منتقل نمی‌شود.",
    citationsSample:
      "مقاله‌های این فهرست رکوردهای نمونه برای پیش‌نمایش‌اند، نه فهرست تأییدشده‌ی ادبیات.",
    citationsVerifiedCount:
      "عدد استناد بالا رقم منتشرشده‌ی این مجموعه است. ردیف‌های زیر جای آن ادبیات نشسته‌اند و چکیده‌ای از آن نیستند.",
    samplePlates: "لام‌های نمونه",
    samplePlatesBody:
      "تصویرهای جایگزین. لام‌های واقعی میکروسکوپ وقتی فراهم شوند جای این‌ها را می‌گیرند.",
    plate: (n: number) => `لام ${n}`,
    referenceSample:
      "استناد نمونه برای این پیش‌نمایش، نه یک مقاله‌ی منتشرشده.",
  },

  researcher: {
    breadcrumb: "پژوهشگران",
    datasetsPublished: "مجموعه‌داده",
    uploads: "بارگذاری",
    downloads: "دریافت",
    views: "بازدید",
    contributions: "مشارکت",
    annotations: "حاشیه‌نگاری",
    expertise: "حوزه‌های تخصص",
    tabDatasets: "مجموعه‌داده‌ها",
    tabAnnotations: "حاشیه‌نگاری‌ها",
    tabProjects: "پروژه‌ها",
    datasetsEmpty: "هنوز مجموعه‌داده‌ی منتشرشده‌ای نیست.",
    annotationsEmpty:
      "پروژه‌های حاشیه‌نگاری که عمومی شده باشند اینجا دیده می‌شوند.",
    projectsEmpty: "هنوز پروژه‌ی عمومی‌ای نیست.",
    joined: (date: string) => `پیوسته از ${date}`,
    annotatedImages: (n: number) => `${n} تصویر حاشیه‌نگاری‌شده`,
    labels: (n: number) => `${n} برچسب`,
  },

  publish: {
    title: "انتشار مجموعه‌داده",
    subtitle:
      "چهار گام. در این پیش‌نمایش چیزی ارسال نمی‌شود — گام آخر نشان می‌دهد یک ارسال واقعی چه چیزی را تأیید می‌کرد.",
    step: (n: number, total: number) => `گام ${n} از ${total}`,
    stepFiles: "فایل‌ها",
    stepMetadata: "شرح",
    stepLicence: "مجوز",
    stepReview: "بازبینی",
    next: "ادامه",
    back: "بازگشت",
    submit: "ارسال برای بررسی",
    filesTitle: "فایل‌هایتان را بارگذاری کنید",
    filesBody:
      "تصویرها، برچسب‌ها، و هر مستندی که همراهشان است. یک فایل فشرده از کل مجموعه هم کافی است.",
    filesDrop: "فایل‌ها را اینجا بکشید، یا انتخابشان کنید",
    filesChoose: "انتخاب فایل",
    filesSample: "انتخاب نمونه، برای آن‌که این گام قابل بازبینی باشد:",
    metaTitle: "مجموعه‌داده را شرح دهید",
    fieldTitle: "عنوان",
    fieldTitlePlaceholder: "گسترش خون محیطی، گروه کودکان",
    fieldDescription: "شرح",
    fieldDescriptionPlaceholder:
      "داده چیست، چگونه ثبت شده، چگونه برچسب خورده، و به چه کاری می‌آید.",
    fieldSampleType: "نوع نمونه",
    fieldModality: "روش تصویربرداری",
    fieldKeywords: "کلیدواژه‌ها",
    fieldKeywordsPlaceholder: "با ویرگول جدا کنید",
    licenceTitle: "یک مجوز برگزینید",
    licenceBody:
      "این تنها تصمیمی است که بازگرداندنش سخت است. به پژوهشگران دیگر می‌گوید با داده‌ی شما چه می‌توانند بکنند.",
    reviewTitle: "ارسال خود را بازبینی کنید",
    reviewBody: "مشخصات زیر را وارسی کنید، سپس ارسال کنید.",
    reviewNothing: "داده نشده",
    successTitle: "ارسال دریافت شد",
    successBody:
      "در سکوی واقعی، مجموعه‌داده‌ی شما اکنون در صف سازمان‌دهی قرار می‌گرفت و با انتشار و صدور شناسه‌ی دیجیتال به شما رایانامه می‌رسید.",
    successNote:
      "چیزی بارگذاری نشد. پشت این پیش‌نمایش هیچ کارسازی نیست.",
    successAgain: "شروع یکی دیگر",
    successBrowse: "بازگشت به مجموعه‌داده‌ها",
  },

  funding: {
    title: "پروژه‌های تأمین مالی",
    subtitle:
      "پژوهش‌هایی که به پشتیبانی نیاز دارند: تجهیزات، دسترسی به نمونه، زمان حاشیه‌نگاری، یا پول.",
    notActive: "تأمین مالی هنوز باز نشده است.",
    notActiveBody:
      "این صفحه‌ها نشان می‌دهند یک پروژه‌ی تأمین‌مالی‌شده چگونه عرضه می‌شود. هیچ تعهدی ثبت نمی‌شود و هیچ پرداختی گرفته نمی‌شود.",
    raised: "گردآمده",
    ofTarget: (target: string) => `از ${target}`,
    daysLeft: (n: number) => `${n} روز مانده`,
    backers: (n: number) => `${n} پشتیبان`,
    viewProject: "دیدن پروژه",
    breadcrumb: "تأمین مالی",
    lead: "سرپرست پروژه",
    collaborators: "همکاران",
    capitalRequired: "سرمایه‌ی موردنیاز",
    capitalSecured: "تأمین‌شده تا کنون",
    nonFinancial: "چیزهای دیگری که این پروژه لازم دارد",
    expectedOutput: "خروجی موردانتظار",
    timeline: "زمان‌بندی",
    incentives: "پشتیبانان چه می‌گیرند",
    support: "پشتیبانی از این پروژه",
    supportAmount: "مبلغ",
    supportCustom: "مبلغ دیگر",
    supportCta: "ثبت پشتیبانی",
    supportDisabled: "ثبت تعهد در این پیش‌نمایش غیرفعال است.",
    aboutProject: "درباره‌ی پروژه",
    status: "وضعیت",
  },

  annotate: {
    title: "میز کار حاشیه‌نگاری یاخته",
    subtitle: "همان ابزار، درون رابین.",
    note: "یک محصول، دو در ورودی",
    noteBody:
      "این یاخته است که درون پوسته‌ی رابین اجرا می‌شود. برنامه‌ی مستقل روی نشانی خودش همین میز کار است — پروژه‌ها و حاشیه‌نگاری‌ها در هر دو یکی‌اند.",
    openStandalone: "باز کردن برنامه‌ی مستقل",
    staticNote:
      "نمایش ایستای میز کار. بوم کارا در نسخه‌ی یاخته است.",
    tools: "ابزارها",
    toolSelect: "انتخاب",
    toolPan: "جابه‌جایی",
    toolCircle: "دایره",
    toolRect: "کادر",
    toolArrow: "پیکان",
    toolFreehand: "آزاد",
    toolText: "متن",
    panelTitle: "حاشیه‌نگاری‌ها",
    panelAdd: "افزودن حاشیه‌نگاری",
    currentImage: "گسترش خون محیطی",
    currentImageMeta: (a: number, c: number) =>
      `${a} حاشیه‌نگاری · ${c} همکار`,
    aiTitle: "دستیار هوشمند",
    aiQuestion: "این سلول چیست؟",
    share: "هم‌رسانی",
    details: "جزئیات",
  },

  auth: {
    loginTitle: "ورود",
    loginSubtitle: "ادامه به داده‌های سلامت رابین.",
    registerTitle: "ساخت حساب",
    registerSubtitle:
      "مجموعه‌داده منتشر کنید، حاشیه‌نگاری کنید، و استنادهایتان را دنبال کنید.",
    google: "ادامه با گوگل",
    phone: "ادامه با شماره‌ی تلفن",
    or: "یا",
    email: "رایانامه",
    emailPlaceholder: "you@university.edu",
    password: "گذرواژه",
    name: "نام و نام خانوادگی",
    namePlaceholder: "نام شما",
    affiliation: "وابستگی سازمانی",
    affiliationPlaceholder: "دانشگاه یا پژوهشگاه",
    signIn: "ورود",
    createAccount: "ساخت حساب",
    noAccount: "هنوز حساب ندارید؟",
    haveAccount: "از پیش حساب دارید؟",
    forgot: "گذرواژه را فراموش کرده‌اید؟",
    previewNote:
      "فقط پیش‌نمایش ظاهری. این فرم کسی را احراز هویت نمی‌کند و چیزی نمی‌فرستد.",
    terms: "با ادامه، شرایط استفاده را می‌پذیرید.",
  },

  about: {
    title: "درباره‌ی رابین",
    breadcrumb: "درباره",
    missionTitle: "برای چه هستیم",
    missionBody:
      "پژوهش تصویربرداری پزشکی بر داده‌ای می‌چرخد که به‌دست آوردنش دشوار است: برچسب‌خورده، با رضایت آگاهانه، با ثبت یکدست، و چنان مستند که دیگری بتواند بر آن بسازد. رابین هست تا آن داده را درست منتشر کند: با مجوز، با شناسه‌ی دیجیتال، با سابقه‌ی آن‌که پدیدآورش کیست و آن‌که به کارش برده کیست.",
    missionBody2:
      "نخستین مجموعه‌ها از کار آزمایشگاهی خودمان بر تصویربرداری سلول‌های خونی بیرون آمد. سکو اکنون بر داده‌ی گروه‌های دیگر هم باز است، با همان شرط‌ها: خاستگاه روشن، مجوز اعلام‌شده، و آماری که هرکس بتواند وارسی کند.",
    valuesTitle: "چگونه کار می‌کنیم",
    value1Title: "خاستگاه مهم‌تر از حجم",
    value1Body:
      "مجموعه‌داده‌ی کوچکی که ثبت و برچسب‌گذاری‌اش مستند است، از مجموعه‌ی بزرگی که نیست ارزشمندتر است.",
    value2Title: "اعتباری که همراه داده می‌ماند",
    value2Body:
      "هر مجموعه‌داده سابقه‌ی استناد خود را نگه می‌دارد، تا پدیدآورندگانش بتوانند نشان دهند کارشان به کجا رسید.",
    value3Title: "ابزار، کنار داده",
    value3Body:
      "دریافت تصویرها تازه آغاز کار است. یاخته روی همین سکوست، تا حاشیه‌نگاری به معنای شروع دوباره در جای دیگر نباشد.",
    teamTitle: "تیم",
    teamNote: "اعضای تیم نمایش‌داده‌شده، نمونه‌اند و برای این پیش‌نمایش‌اند.",
    contactTitle: "تماس",
    contactBody:
      "پرسش درباره‌ی یک مجموعه‌داده، یک مجوز، یا انتشار با ما: بنویسید، پاسخ می‌دهیم.",
    contactName: "نام شما",
    contactEmail: "رایانامه‌ی شما",
    contactSubject: "موضوع",
    contactMessage: "پیام",
    contactSend: "فرستادن پیام",
    contactPreview: "این فرم فقط ظاهری است و چیزی نمی‌فرستد.",
    contactSent: "در سایت واقعی، پیام شما اکنون در راه بود.",
    addressTitle: "کجاییم",
    address: "تهران، ایران",
  },

  social: {
    follow: "دنبال کردن",
    following: "دنبال می‌کنید",
    save: "ذخیره",
    saved: "ذخیره شد",
    endorse: "تأیید",
    endorsed: "تأیید شد",
    preview:
      "دنبال‌کردن، ذخیره و تأیید فقط ظاهری است. این پیش‌نمایش چیزی نگه نمی‌دارد.",
    comments: (n: number) => `${n} دیدگاه`,
    followPerson: (name: string) => `دنبال کردن ${name}`,
    followingPerson: (name: string) => `در حال دنبال کردن ${name}`,
    saveDataset: (title: string) => `ذخیره‌ی ${title}`,
    savedDataset: (title: string) => `${title} ذخیره شد`,
    endorsePerson: (name: string) => `تأیید ${name}`,
    endorsedPerson: (name: string) => `${name} تأیید شد`,
    rank: (n: number) => `رتبه‌ی ${n}`,
  },

  common: {
    close: "بستن",
    cancel: "انصراف",
    all: "همه",
    viewAll: "دیدن همه",
    notFound: "پیدا نشد",
    notFoundBody: "چنین صفحه‌ای وجود ندارد.",
    backHome: "بازگشت به خانه",
    skipToContent: "پرش به محتوا",
  },

  time: {
    daysAgo: (n: number) => `${n} روز پیش`,
    monthsAgo: (n: number) => `${n} ماه پیش`,
    yearsAgo: (n: number) => `${n} سال پیش`,
  },
};
