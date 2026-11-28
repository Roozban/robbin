import type { Localized } from "@/lib/i18n";

/**
 * Shared vocabulary for the fixtures.
 *
 * The ids here are what the filter rail filters on and what the URLs use.
 * Their labels live in `taxonomy.ts` so they can be translated.
 */

export type SampleTypeId =
  | "wbc"
  | "bone-marrow"
  | "peripheral-smear"
  | "tissue"
  | "platelet"
  | "leukaemia";

export type ModalityId =
  | "light-microscopy"
  | "phase-contrast"
  | "histopathology"
  | "smartphone-microscopy"
  | "whole-slide";

export type LicenceId =
  | "cc-by-4.0"
  | "cc-by-nc-4.0"
  | "cc-by-sa-4.0"
  | "cc0-1.0";

export interface FileNode {
  name: string;
  /** Size in gigabytes. Folders carry the sum of their children. */
  size: number;
  format: string;
  /** Number of files inside, for folders. */
  items?: number;
  children?: FileNode[];
}

export interface Dataset {
  id: string;
  title: Localized;
  /** One line, for the card. */
  summary: Localized;
  /** Several paragraphs, for the Overview tab. */
  description: Localized[];
  /** Researcher ids, in author order. */
  authorIds: string[];
  sampleTypes: SampleTypeId[];
  modalities: ModalityId[];
  licence: LicenceId;
  doi: string;
  /**
   * The published paper this dataset accompanies, written out as it should
   * be cited. These are real references where the dataset is real.
   */
  reference?: {
    text: string;
    url: string;
    /** True where the dataset, the paper and the DOI are genuine. */
    verified: boolean;
  };
  publishedAt: string;
  updatedAt: string;
  version: string;
  /** Total size in gigabytes. */
  sizeGb: number;
  imageCount: number;
  fileCount: number;
  formats: string[];
  views: number;
  downloads: number;
  uniqueUsers: number;
  countries: number;
  /** Citation count. Genuine for the two published Raabin datasets. */
  citationCount: number;
  featured: boolean;
  /** Tailwind-friendly tint for the placeholder thumbnail. */
  tint: string;
  files: FileNode[];
  structureNote: Localized;
}

/** A research area on a profile, with a sample endorsement count. */
export interface Expertise {
  area: Localized;
  /**
   * Sample endorsements. Only ever attached to the fictional profiles in
   * `researchers.ts`.
   */
  endorsements: number;
}

export interface Researcher {
  id: string;
  name: Localized;
  /** Academic title, e.g. Associate Professor. */
  title: Localized;
  affiliation: Localized;
  /** Sample place. These profiles are fictional and based in the preview's city. */
  location: Localized;
  bio: Localized;
  expertise: Expertise[];
  joinedAt: string;
  initials: string;
  tint: string;
  stats: {
    datasets: number;
    uploads: number;
    downloads: number;
    views: number;
    contributions: number;
    annotations: number;
    /** Sample follower count. Fictional profiles only. */
    followers: number;
  };
  links: { label: string; href: string }[];
  annotationProjects: {
    id: string;
    name: Localized;
    images: number;
    labels: number;
    updatedAt: string;
  }[];
  /** Funding project ids this person leads or collaborates on. */
  projectIds: string[];
}

export interface Citation {
  id: string;
  datasetId: string;
  title: string;
  authors: string;
  journal: string;
  year: number;
  /** Where the citing group is based. */
  country: Localized;
  doi?: string;
}

export interface FundingProject {
  id: string;
  title: Localized;
  summary: Localized;
  description: Localized[];
  leadId: string;
  collaboratorIds: string[];
  /** Fixture datasets this appeal is tied to. */
  datasetIds: string[];
  /** US dollars. Illustrative sample figures, not an open appeal. */
  targetAmount: number;
  raisedAmount: number;
  backers: number;
  daysLeft: number;
  nonFinancialNeeds: Localized[];
  expectedOutput: Localized[];
  timeline: { period: Localized; milestone: Localized }[];
  incentives: Localized[];
  tint: string;
}
