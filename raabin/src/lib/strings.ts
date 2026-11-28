/**
 * Every user-facing string on the site lives here, in two dictionaries.
 *
 * This follows Yaakhté's `strings.ts` pattern and extends it: Raabin ships
 * English and Persian from day one, with a toggle in the header.
 *
 * Rule for this codebase: no literal user-facing text inside a component.
 * Import it from here, through `useStrings()`.
 *
 * `en` is the source of truth. `fa` is typed against it, so leaving a key
 * untranslated is a build error rather than an English word surfacing in
 * the middle of the Persian site.
 */

export const en = {
  app: {
    name: "Raabin Health Data",
    short: "Raabin",
    tagline: "Open medical image datasets for research.",
    previewBadge: "Preview — sample data",
    previewBadgeTitle:
      "This is a design preview. Every figure and profile on it is sample data, not a live database.",
  },

  nav: {
    home: "Home",
    datasets: "Datasets",
    researchers: "Researchers",
    annotate: "Yaakhté",
    funding: "Funding",
    about: "About",
    publish: "Publish a dataset",
    login: "Sign in",
    register: "Create account",
    menu: "Menu",
    language: "Language",
    otherLanguage: "فارسی",
  },

  footer: {
    product: "Platform",
    resources: "Resources",
    organisation: "Organisation",
    docs: "Documentation",
    licences: "Licences",
    terms: "Terms of use",
    privacy: "Privacy",
    contact: "Contact",
    team: "Team",
    rights:
      "Raabin Health Data. Datasets are released under their own licences.",
    poweredBy: "Powered by Nimaad",
    blurb:
      "A publishing platform for medical image data: datasets, provenance, citation records and annotation, in one place.",
  },

  home: {
    heroEyebrow: "Open medical imaging data",
    heroTitle: "Publish, find and cite medical image datasets.",
    heroBody:
      "Raabin hosts labelled microscope and clinical imaging data for researchers. Every dataset carries its licence, its DOI and the papers that cite it, so work built on it can be traced.",
    heroPrimary: "Browse datasets",
    heroSecondary: "Publish your data",
    statsTitle: "The ecosystem so far",
    statsNote: "Figures shown are illustrative sample data.",
    statDatasets: "Datasets",
    statDownloads: "Downloads",
    statCitations: "Citations",
    statCountries: "Countries reached",
    statResearchers: "Researchers",
    featuredTitle: "Featured datasets",
    featuredBody: "The collections most used by the research community.",
    featuredAll: "See all datasets",
    publishTitle: "Have data worth sharing?",
    publishBody:
      "Publishing on Raabin gives your dataset a DOI, a licence of your choosing, download statistics, and a citation record that follows it through the literature.",
    publishCta: "Start a submission",
    publishPoint1: "A permanent DOI and citation record",
    publishPoint2: "Your choice of licence, stated plainly",
    publishPoint3: "Download and reach statistics you can quote",
    yakhteEyebrow: "Part of the same platform",
    yakhteTitle: "Yaakhté — annotate what you download",
    yakhteBody:
      "Yaakhté is the annotation tool built alongside Raabin. Label cells, draw regions, work with collaborators, and export the annotations next to the images. Open it from any dataset page, or use it on its own.",
    yakhteCta: "Open Yaakhté",
    yakhtePoint1: "Circle, box, arrow and freehand annotation",
    yakhtePoint2: "Shared projects with per-collaborator access",
    yakhtePoint3: "Export as JSON, or as flattened images",
    activityTitle: "Recent activity",
    activityBody:
      "A sample feed of publishes and updates, drawn from the preview collections. It is not a live record.",
    activityUpdated: "updated a dataset",
    activityPublished: "published a dataset",
    rankingTitle: "Most downloaded",
    rankingBody: "Ranked from the sample collections.",
  },

  datasets: {
    title: "Datasets",
    subtitle: "Labelled medical image collections, free to download and cite.",
    search: "Search datasets, authors, sample types",
    searchLabel: "Search",
    filters: "Filters",
    clearFilters: "Clear all",
    filterSampleType: "Sample type",
    filterModality: "Modality",
    filterLicence: "Licence",
    filterSize: "Size",
    sortBy: "Sort by",
    sortPopular: "Most downloaded",
    sortRecent: "Recently updated",
    sortCited: "Most cited",
    sortSizeDesc: "Largest first",
    sortTitle: "Title",
    resultCount: (n: number) => (n === 1 ? "1 dataset" : `${n} datasets`),
    emptyTitle: "No datasets match those filters.",
    emptyBody: "Try removing a filter, or searching for a broader term.",
    emptyAction: "Clear all filters",
    updated: (ago: string) => `Updated ${ago}`,
    files: (n: number) => (n === 1 ? "1 file" : `${n} files`),
    downloads: "downloads",
    sizeUnder1: "Under 1 GB",
    size1to10: "1 to 10 GB",
    sizeOver10: "Over 10 GB",
    showFilters: "Filters",
  },

  dataset: {
    by: "by",
    download: "Download",
    cite: "Cite",
    openInYakhte: "Open in Yaakhté",
    openInYakhteHint:
      "Loads this collection into the Yaakhté annotation workspace.",
    statViews: "Views",
    statDownloads: "Downloads",
    statUniqueUsers: "Unique users",
    statCountries: "Countries",
    statCitations: "Citations",
    statUpdated: "Last updated",
    tabOverview: "Overview",
    tabFiles: "Files",
    tabCitations: "Citations",
    tabDiscussion: "Discussion",
    about: "About this dataset",
    howToCite: "How to cite",
    howToCiteBody:
      "If this dataset contributes to your work, please cite the paper below. The DOI resolves to the published article.",
    copyCitation: "Copy citation",
    copied: "Citation copied.",
    structure: "Dataset structure",
    structureBody: "How the archive is laid out once unpacked.",
    filesBody: "Download the whole archive, or a single folder.",
    fileName: "Name",
    fileSize: "Size",
    fileFormat: "Format",
    fileItems: "Items",
    citationsBody: (n: number) =>
      `${n} publications in the indexed literature build on this data.`,
    citationsShown: (n: number, total: number) =>
      `Showing ${n} of ${total}.`,
    discussionEmpty: "No discussion yet.",
    discussionBody:
      "Questions about the labelling protocol, the capture setup or the licence will appear here.",
    discussionDisabled: "Discussion opens once accounts are live.",
    metadata: "Dataset details",
    metaDoi: "DOI",
    metaLicence: "Licence",
    metaPublished: "Published",
    metaUpdated: "Updated",
    metaSize: "Total size",
    metaFormat: "Format",
    metaVersion: "Version",
    metaSampleType: "Sample type",
    metaModality: "Modality",
    metaImages: "Images",
    authorsTitle: "Authors",
    relatedTitle: "Related datasets",
    downloadPreview:
      "Downloads are switched off in this preview. Nothing is transferred.",
    citationsSample:
      "The papers listed here are sample records for this preview. They are not a verified list of the literature.",
    citationsVerifiedCount:
      "The citation count above is the published figure for this collection. The rows below stand in for that literature; they are not an extract of it.",
    samplePlates: "Sample plates",
    samplePlatesBody:
      "Stand-in images. Real microscope plates replace these when they are supplied.",
    plate: (n: number) => `Plate ${n}`,
    referenceSample:
      "Sample citation written for this preview, not a published paper.",
  },

  researcher: {
    breadcrumb: "Researchers",
    datasetsPublished: "Datasets",
    uploads: "Uploads",
    downloads: "Downloads",
    views: "Views",
    contributions: "Contributions",
    annotations: "Annotations",
    expertise: "Areas of expertise",
    tabDatasets: "Datasets",
    tabAnnotations: "Annotations",
    tabProjects: "Projects",
    datasetsEmpty: "No published datasets yet.",
    annotationsEmpty: "Annotation projects shared publicly appear here.",
    projectsEmpty: "No public projects yet.",
    joined: (date: string) => `Joined ${date}`,
    annotatedImages: (n: number) =>
      n === 1 ? "1 annotated image" : `${n} annotated images`,
    labels: (n: number) => (n === 1 ? "1 label" : `${n} labels`),
    directoryTitle: "Researchers",
    directorySubtitle:
      "Sample profiles for this preview. Every person here is fictional.",
    search: "Search researchers, affiliations, areas",
    searchLabel: "Search",
    filterArea: "Research area",
    filterAffiliation: "Affiliation",
    clearFilters: "Clear all",
    resultCount: (n: number) => (n === 1 ? "1 researcher" : `${n} researchers`),
    emptyTitle: "No researchers match.",
    emptyBody: "Try a broader search, or clear a filter.",
    emptyAction: "Clear filters",
    statCitations: "Citations",
    statFollowers: "Followers",
    citationsOfDatasets:
      "The citation figure is the sum of the citation counts on the datasets listed on this profile.",
    about: "About",
    tabActivity: "Activity",
    tabPublications: "Publications",
    collaborators: "Collaborators",
    collaboratorsEmpty: "No co-authors on the collections listed here.",
    publicationsNote:
      "These rows are the sample citation records of the datasets on this profile. They are not a verified bibliography, and the person is a sample profile. Where a dataset is a published collection, its own citation count is the published figure.",
    activityAnnotated: "updated an annotation project",
    youEndorsed: (area: string) =>
      `You endorsed ${area}. This preview does not keep it.`,
    linkPreview: "This link is visual only in the preview.",
    projectsTitle: "Projects",
  },

  me: {
    title: "My profile",
    menu: "My profile",
    badge: "This is your profile",
    browserNote:
      "Demo only. Profile edits, datasets, and pledges are stored in this browser and are not published to a server.",
    edit: "Edit profile",
    save: "Save profile",
    saved: "Profile saved in this browser.",
    publicLink: "View the public profile",
    publish: "Publish a dataset",
    myDatasets: "My datasets",
    draft: "Draft",
    published: "Published",
    private: "Private",
    editItem: "Edit",
    deleteItem: "Delete",
    unpublish: "Unpublish",
    publishItem: "Publish",
    actionNote: "These actions change only this browser’s preview.",
    savedTitle: "Saved datasets",
    savedEmpty: "Datasets you save appear here.",
    followedTitle: "Followed researchers",
    followedEmpty: "Researchers you follow appear here.",
    fundingTitle: "My funding",
    pledgesTitle: "My pledges",
    pledgesNote: "Sample pledges for this preview. No payment was taken.",
    activityTitle: "Activity",
    notifications: "Notifications",
    notifyDraft: "A draft is waiting in this browser.",
    notifyPublished: "A dataset was published in this browser.",
    fieldAffiliation: "Affiliation",
    fieldLocation: "Location",
    fieldBio: "Bio",
    fieldTitleEn: "Title in English",
    fieldTitleFa: "Title in Persian",
    fieldSummaryEn: "Short summary in English",
    fieldSummaryFa: "Short summary in Persian",
    fieldBodyEn: "Description in English",
    fieldBodyFa: "Description in Persian",
    fieldLabels: "Classes or labels",
    fieldCounts: "Counts and files",
    fieldImages: "Image count",
    fieldFiles: "File count",
    fieldFormats: "Formats",
    fieldSize: "Size in GB",
    fieldPreviews: "Preview images",
    fieldPreviewsHint: "Chosen files are previewed in this tab only. They are not uploaded.",
    fieldCollaborators: "Collaborators",
    fieldFunding: "Related funding project",
    fieldNone: "None",
    fieldVisibility: "Visibility",
    visibilityPublic: "Public",
    visibilityPrivate: "Private",
    stepBasics: "Titles",
    stepStory: "Description",
    stepTaxonomy: "Taxonomy",
    stepFiles: "Files",
    stepPictures: "Previews",
    stepPeople: "People",
    stepReview: "Review",
    saveDraft: "Save draft",
    publishNow: "Publish in this browser",
    required: "Add a title in both languages, one sample type, and a licence.",
    missing: "This dataset is not in this browser.",
  },

  publish: {
    title: "Publish a dataset",
    subtitle:
      "Four steps. Nothing is submitted in this preview — the last step shows what a real submission would confirm.",
    step: (n: number, total: number) => `Step ${n} of ${total}`,
    stepFiles: "Files",
    stepMetadata: "Description",
    stepLicence: "Licence",
    stepReview: "Review",
    next: "Continue",
    back: "Back",
    submit: "Submit for review",
    filesTitle: "Upload your files",
    filesBody:
      "Images, labels, and any documentation that goes with them. A ZIP of the whole collection is fine.",
    filesDrop: "Drag files here, or choose them",
    filesChoose: "Choose files",
    filesSample: "Sample selection, shown so the step can be reviewed:",
    metaTitle: "Describe the dataset",
    fieldTitle: "Title",
    fieldTitlePlaceholder: "Peripheral blood smear, paediatric cohort",
    fieldDescription: "Description",
    fieldDescriptionPlaceholder:
      "What the data is, how it was captured, how it was labelled, and what it is good for.",
    fieldSampleType: "Sample type",
    fieldModality: "Modality",
    fieldKeywords: "Keywords",
    fieldKeywordsPlaceholder: "Comma separated",
    licenceTitle: "Choose a licence",
    licenceBody:
      "This is the one decision that is hard to undo. It tells other researchers what they may do with your data.",
    reviewTitle: "Review your submission",
    reviewBody: "Check the details below, then submit.",
    reviewNothing: "Not given",
    successTitle: "Submission received",
    successBody:
      "In the live platform your dataset would now be queued for curation, and you would be emailed when it is published with its DOI.",
    successNote: "Nothing was uploaded. This preview has no server behind it.",
    successAgain: "Start another",
    successBrowse: "Back to datasets",
  },

  funding: {
    title: "Funding projects",
    subtitle:
      "Research that needs backing: equipment, access to samples, annotation time, or money.",
    notActive: "Funding is not open yet.",
    notActiveBody:
      "These pages show how a funded project would be presented. Nothing can be pledged and no payment is taken.",
    raised: "raised",
    ofTarget: (target: string) => `of ${target}`,
    daysLeft: (n: number) => (n === 1 ? "1 day left" : `${n} days left`),
    backers: (n: number) => (n === 1 ? "1 supporter" : `${n} supporters`),
    viewProject: "View project",
    breadcrumb: "Funding",
    lead: "Project lead",
    collaborators: "Collaborators",
    capitalRequired: "Capital required",
    capitalSecured: "Secured so far",
    nonFinancial: "Other things this project needs",
    expectedOutput: "Expected output",
    timeline: "Timeline",
    incentives: "What supporters get",
    support: "Support this project",
    supportAmount: "Amount",
    supportCustom: "Other amount",
    supportCta: "Pledge support",
    supportDisabled: "Pledging is disabled in this preview.",
    aboutProject: "About the project",
    status: "Status",
    whyTitle: "Why this work needs backing",
    whyBody:
      "Labelled medical images are slow to make. Support here is for reader time, shared equipment, and keeping the collections open. The figures on these pages are sample amounts for the preview.",
    sampleMoney:
      "Project totals are illustrative sample figures in US dollars. They are not an open appeal, and they are not a toman price.",
    waysTitle: "Three ways to support",
    wayPlatformTitle: "Support Raabin",
    wayPlatformBody:
      "Back the platform itself: curation, hosting, and keeping published collections available.",
    wayProjectTitle: "Support a project",
    wayProjectBody:
      "Back one collection in progress: labelling time, a scanner, or a field study.",
    wayResearcherTitle: "Support a researcher",
    wayResearcherBody:
      "Back a person whose profile is on Raabin. The people shown are fictional sample profiles.",
    supportersTitle: "Recent supporters",
    supportersNote:
      "Names and amounts here are sample entries for the preview. They are not donations, and they do not add up to the totals above.",
    supportedPlatform: "supported Raabin",
    supportedProject: "supported a project",
    supportedResearcher: "supported a researcher",
    tiersTitle: "Sample pledge amounts",
    tiersNote:
      "Choose an amount to see the confirmation. In Persian the choices are sample toman figures, with the rial equivalent. Nothing is charged.",
    linkedDatasets: "Related datasets",
    updates: "Updates",
    supportPlatform: "Support Raabin",
    supportResearcher: "Support this researcher",
    supportDataset: "Support this dataset",
    noPaymentTitle: "Preview only. No payment was made.",
    noPaymentBody:
      "This form stores nothing and takes nothing. A live appeal would confirm the amount before any transfer.",
    pledged: (amount: string) => `Amount shown: ${amount}.`,
  },

  annotate: {
    title: "Yaakhté annotation workspace",
    subtitle: "The same tool, inside Raabin.",
    note: "One product, two entry points",
    noteBody:
      "This is Yaakhté running inside the Raabin shell. The standalone app at its own address is the same workspace — the projects and annotations are the same either way.",
    openStandalone: "Open the standalone app",
    staticNote:
      "Static representation of the workspace. The working canvas is in the Yaakhté build.",
    tools: "Tools",
    toolSelect: "Select",
    toolPan: "Pan",
    toolCircle: "Circle",
    toolRect: "Rectangle",
    toolArrow: "Arrow",
    toolFreehand: "Freehand",
    toolText: "Text",
    panelTitle: "Annotations",
    panelAdd: "Add annotation",
    currentImage: "Peripheral blood smear",
    currentImageMeta: (a: number, c: number) =>
      `${a} annotations · ${c} collaborators`,
    aiTitle: "AI assistant",
    aiQuestion: "What is this cell?",
    share: "Share",
    details: "Details",
  },

  auth: {
    loginTitle: "Sign in",
    loginSubtitle: "Continue to Raabin Health Data.",
    registerTitle: "Create an account",
    registerSubtitle: "Publish datasets, annotate, and follow your citations.",
    google: "Continue with Google",
    phone: "Continue with phone number",
    or: "or",
    email: "Email",
    emailPlaceholder: "you@university.edu",
    password: "Password",
    name: "Full name",
    namePlaceholder: "Your name",
    affiliation: "Affiliation",
    affiliationPlaceholder: "University or institute",
    signIn: "Sign in",
    createAccount: "Create account",
    noAccount: "No account yet?",
    haveAccount: "Already have an account?",
    forgot: "Forgot your password?",
    previewNote:
      "Visual preview only. This form authenticates nobody and sends nothing.",
    terms: "By continuing you accept the terms of use.",
    username: "Username",
    usernamePlaceholder: "daneshvar",
    demoTitle: "Demo accounts",
    demoNote:
      "Demo only, not real security. These passwords are sample text for the preview. Nothing is checked on a server.",
    roleResearcher: "Researcher",
    roleReviewer: "Reviewer",
    invalid: "That username and password do not match a demo account.",
    signOut: "Sign out",
    accountMenu: "Account",
    useDemo: "Sign in with this account",
    returnAfter: "After signing in you will return to the page you asked for.",
  },

  about: {
    title: "About Raabin",
    breadcrumb: "About",
    missionTitle: "What we are for",
    missionBody:
      "Medical imaging research runs on data that is hard to get: labelled, consented, consistently captured, and documented well enough for someone else to build on. Raabin exists to publish that data properly, with a licence, a DOI, a record of who made it and a record of who has used it.",
    missionBody2:
      "The first collections came out of our own laboratory work on blood cell imaging. The platform is now open to datasets from other groups, under the same terms: clear provenance, a stated licence, and statistics anyone can check.",
    valuesTitle: "How we work",
    value1Title: "Provenance over volume",
    value1Body:
      "A smaller dataset whose capture and labelling are documented is worth more than a large one that is not.",
    value2Title: "Credit that follows the data",
    value2Body:
      "Every dataset keeps a citation record, so the people who produced it can show what it led to.",
    value3Title: "Tools next to the data",
    value3Body:
      "Downloading images is only the start. Yaakhté sits on the same platform, so annotating does not mean starting again somewhere else.",
    teamTitle: "Team",
    teamNote: "Team members shown here are sample entries for this preview.",
    contactTitle: "Contact",
    contactBody:
      "Questions about a dataset, a licence, or publishing with us: write to us and we will reply.",
    contactName: "Your name",
    contactEmail: "Your email",
    contactSubject: "Subject",
    contactMessage: "Message",
    contactSend: "Send message",
    contactPreview: "This form is visual only and sends nothing.",
    contactSent: "In the live site your message would now be on its way.",
    addressTitle: "Where we are",
    address: "Tehran, Iran",
  },

  social: {
    follow: "Follow",
    following: "Following",
    save: "Save",
    saved: "Saved",
    endorse: "Endorse",
    endorsed: "Endorsed",
    preview:
      "Follow, save, endorse and message are visual only. This preview stores nothing.",
    message: "Message",
    messagePerson: (name: string) => `Message ${name}`,
    messagePreview: "Messaging is visual only. Nothing is sent.",
    endorseArea: (area: string) => `Endorse ${area}`,
    endorsedArea: (area: string) => `Endorsed ${area}`,
    comments: (n: number) => (n === 1 ? "1 comment" : `${n} comments`),
    followPerson: (name: string) => `Follow ${name}`,
    followingPerson: (name: string) => `Following ${name}`,
    saveDataset: (title: string) => `Save ${title}`,
    savedDataset: (title: string) => `Saved ${title}`,
    endorsePerson: (name: string) => `Endorse ${name}`,
    endorsedPerson: (name: string) => `Endorsed ${name}`,
    rank: (n: number) => `Rank ${n}`,
  },

  common: {
    close: "Close",
    cancel: "Cancel",
    all: "All",
    viewAll: "View all",
    notFound: "Not found",
    notFoundBody: "That page does not exist.",
    backHome: "Back to the home page",
    skipToContent: "Skip to content",
  },

  time: {
    daysAgo: (n: number) => (n === 1 ? "1 day ago" : `${n} days ago`),
    monthsAgo: (n: number) => (n === 1 ? "1 month ago" : `${n} months ago`),
    yearsAgo: (n: number) => (n === 1 ? "1 year ago" : `${n} years ago`),
  },
} as const;

/**
 * Widen literal strings to `string`, but keep every key and every function's
 * arguments. `as const` makes the English copy the source of truth for the
 * shape; without this widening the Persian dictionary would have to repeat
 * the English text character for character.
 */
type Stringify<T> = {
  [K in keyof T]: T[K] extends string
    ? string
    : T[K] extends (...args: infer P) => unknown
      ? (...args: P) => string
      : Stringify<T[K]>;
};

/** The shape every dictionary has to satisfy. */
export type Dictionary = Stringify<typeof en>;
