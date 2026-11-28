"use client";

import { useSyncExternalStore } from "react";

import { datasets as fixtureDatasets, getDataset } from "@/data/datasets";
import { projectsFor } from "@/data/projects";
import type { Dataset, LicenceId, ModalityId, SampleTypeId } from "@/data/types";
import type { Localized } from "@/lib/i18n";
import { DEMO_ACCOUNTS, readDemoSession } from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";

/**
 * Everything a signed-in demo user adds or changes.
 * It lives in localStorage for that username and never leaves the browser.
 */

export interface OwnedDataset {
  id: string;
  status: "draft" | "published";
  visibility: "public" | "private";
  title: Localized;
  summary: Localized;
  description: Localized[];
  sampleTypes: SampleTypeId[];
  modalities: ModalityId[];
  /** Class names, comma separated. */
  labels: string;
  licence: LicenceId;
  imageCount: number;
  fileCount: number;
  formats: string[];
  sizeGb: number;
  collaboratorIds: string[];
  fundingProjectId: string;
  previewNames: string[];
  createdAt: string;
  updatedAt: string;
}

export interface ProfileEdits {
  title: Localized;
  affiliation: Localized;
  location: Localized;
  bio: Localized;
}

export interface SamplePledge {
  id: string;
  projectId: string;
  amountUsd: number;
  at: string;
}

export interface UserLibrary {
  owned: OwnedDataset[];
  /** Fixture id -> replacement fields from this browser. */
  edits: Record<string, OwnedDataset>;
  hidden: string[];
  profile: ProfileEdits | null;
  savedIds: string[];
  followedIds: string[];
  pledges: SamplePledge[];
}

const listeners = new Set<() => void>();
let version = 0;

function keyFor(username: string): string {
  return `raabin.library.${username}`;
}

function emptyLibrary(username: string): UserLibrary {
  const account = DEMO_ACCOUNTS.find((item) => item.username === username);
  const first = account ? projectsFor(account.researcherId)[0] : undefined;
  return {
    owned: [],
    edits: {},
    hidden: [],
    profile: null,
    savedIds: [],
    followedIds: [],
    pledges: first
      ? [{ id: `sample-${first.id}`, projectId: first.id, amountUsd: 25, at: "2026-11-01" }]
      : [],
  };
}

export function readLibrary(username: string): UserLibrary {
  if (!username || typeof window === "undefined") return emptyLibrary(username);
  try {
    const raw = window.localStorage.getItem(keyFor(username));
    if (!raw) return emptyLibrary(username);
    const parsed = JSON.parse(raw) as UserLibrary;
    return {
      ...emptyLibrary(username),
      ...parsed,
      owned: parsed.owned ?? [],
      edits: parsed.edits ?? {},
      hidden: parsed.hidden ?? [],
      savedIds: parsed.savedIds ?? [],
      followedIds: parsed.followedIds ?? [],
      pledges: parsed.pledges ?? [],
    };
  } catch {
    return emptyLibrary(username);
  }
}

export function writeLibrary(username: string, library: UserLibrary): void {
  if (!username) return;
  try {
    window.localStorage.setItem(keyFor(username), JSON.stringify(library));
  } catch {
    // The preview still updates in memory for this tick via version, but a
    // full reload may not see it if storage is blocked.
  }
  version += 1;
  listeners.forEach((listener) => listener());
}

export function updateLibrary(
  username: string,
  change: (library: UserLibrary) => UserLibrary,
): void {
  writeLibrary(username, change(readLibrary(username)));
}

export function libraryVersion(): number {
  return version;
}

export function subscribeLibrary(onStoreChange: () => void): () => void {
  listeners.add(onStoreChange);
  return () => listeners.delete(onStoreChange);
}

function librarySnapshot(): number {
  return version;
}

export function useUserLibrary(): { username: string; library: UserLibrary } | null {
  const session = useDemoSession();
  useSyncExternalStore(subscribeLibrary, librarySnapshot, () => 0);
  if (!session) return null;
  return { username: session.username, library: readLibrary(session.username) };
}

export function currentUsername(): string {
  return readDemoSession()?.username ?? "";
}

const previewUrls = new Map<string, string[]>();

export function setPreviewUrls(id: string, urls: string[]): void {
  previewUrls.set(id, urls);
}

export function previewUrlsFor(id: string): string[] {
  return previewUrls.get(id) ?? [];
}

export function ownedToDataset(record: OwnedDataset, ownerId: string): Dataset {
  const today = record.updatedAt.slice(0, 10);
  return {
    id: record.id,
    title: record.title,
    summary: record.summary,
    description: record.description.length
      ? record.description
      : [{ en: record.summary.en, fa: record.summary.fa }],
    authorIds: [ownerId, ...record.collaboratorIds.filter((id) => id !== ownerId)],
    sampleTypes: record.sampleTypes,
    modalities: record.modalities,
    licence: record.licence,
    doi: "",
    publishedAt: record.createdAt.slice(0, 10),
    updatedAt: today,
    version: "0.1",
    sizeGb: record.sizeGb,
    imageCount: record.imageCount,
    fileCount: record.fileCount,
    formats: record.formats,
    views: 0,
    downloads: 0,
    uniqueUsers: 0,
    countries: 0,
    citationCount: 0,
    featured: false,
    tint: "oklch(0.62 0.17 275)",
    files: [],
    structureNote: {
      en: "Saved in this browser only. The file list is not a downloadable archive.",
      fa: "فقط در همین مرورگر ذخیره شده. فهرست فایل یک بایگانی قابل دریافت نیست.",
    },
  };
}

export function ownerResearcherId(username: string): string {
  return DEMO_ACCOUNTS.find((item) => item.username === username)?.researcherId ?? "";
}

/** Fixture datasets after this browser's edits, hides, and new publications. */
export function publicDatasets(username: string): Dataset[] {
  const library = username ? readLibrary(username) : emptyLibrary("");
  const ownerId = ownerResearcherId(username);
  const visibleFixtures = fixtureDatasets
    .filter((dataset) => !library.hidden.includes(dataset.id))
    .map((dataset) => applyEdit(dataset, library.edits[dataset.id], ownerId))
    .filter((dataset) => {
      const edit = library.edits[dataset.id];
      if (!edit) return true;
      return edit.status === "published" && edit.visibility === "public";
    });
  const published = library.owned
    .filter((item) => item.status === "published" && item.visibility === "public")
    .map((item) => ownedToDataset(item, ownerId));
  return [...published, ...visibleFixtures];
}

function applyEdit(dataset: Dataset, edit: OwnedDataset | undefined, ownerId: string): Dataset {
  if (!edit) return dataset;
  const next = ownedToDataset(edit, ownerId || dataset.authorIds[0] || "");
  return {
    ...dataset,
    title: next.title,
    summary: next.summary,
    description: next.description,
    sampleTypes: next.sampleTypes,
    modalities: next.modalities,
    licence: next.licence,
    sizeGb: next.sizeGb,
    imageCount: next.imageCount,
    fileCount: next.fileCount,
    formats: next.formats,
    updatedAt: next.updatedAt,
    authorIds: next.authorIds,
  };
}

export function resolveDataset(id: string): Dataset | undefined {
  const username = currentUsername();
  const ownerId = ownerResearcherId(username);
  if (username) {
    const library = readLibrary(username);
    const owned = library.owned.find((item) => item.id === id);
    if (owned) return ownedToDataset(owned, ownerId);
    const fixture = getDataset(id);
    if (fixture && library.edits[id]) return applyEdit(fixture, library.edits[id], ownerId);
    if (fixture && !library.hidden.includes(id)) return fixture;
  }
  return getDataset(id);
}

export function datasetPath(id: string): string {
  return id.startsWith("ud-") ? `/datasets/view/?id=${encodeURIComponent(id)}` : `/datasets/${id}`;
}

export function newOwnedId(): string {
  return `ud-${Date.now().toString(36)}`;
}
