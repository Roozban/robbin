import { datasets } from "@/data/datasets";
import { getResearcher } from "@/data/researchers";
import {
  licenceLabel,
  modalityLabel,
  sampleTypeLabel,
  sizeBucketOf,
  type SizeBucketId,
} from "@/data/taxonomy";
import type { Dataset, LicenceId, ModalityId, SampleTypeId } from "@/data/types";
import type { Lang } from "@/lib/i18n";

export type SortKey = "popular" | "recent" | "cited" | "size" | "title";

export interface CatalogFilters {
  query: string;
  sort: SortKey;
  sampleTypes: SampleTypeId[];
  modalities: ModalityId[];
  licences: LicenceId[];
  sizes: SizeBucketId[];
}

export const emptyFilters = {
  sampleTypes: [],
  modalities: [],
  licences: [],
  sizes: [],
} as const;

type Facet = "sample" | "modality" | "licence" | "size";

function haystack(dataset: Dataset): string {
  const authors = dataset.authorIds.flatMap((id) => {
    const person = getResearcher(id);
    if (!person) return [];
    return [
      person.name.en,
      person.name.fa,
      person.affiliation.en,
      person.affiliation.fa,
    ];
  });
  const types = dataset.sampleTypes.flatMap((id) => {
    const label = sampleTypeLabel(id);
    return [label.en, label.fa];
  });
  const modalities = dataset.modalities.flatMap((id) => {
    const label = modalityLabel(id);
    return [label.en, label.fa];
  });
  const licence = licenceLabel(dataset.licence);
  return [
    dataset.id,
    dataset.title.en,
    dataset.title.fa,
    dataset.summary.en,
    dataset.summary.fa,
    dataset.doi,
    licence.en,
    licence.fa,
    ...authors,
    ...types,
    ...modalities,
  ]
    .join("\n")
    .toLowerCase();
}

function matches(
  dataset: Dataset,
  filters: CatalogFilters,
  ignore?: Facet,
): boolean {
  const query = filters.query.trim().toLowerCase();
  if (query && !haystack(dataset).includes(query)) return false;

  if (
    ignore !== "sample" &&
    filters.sampleTypes.length > 0 &&
    !dataset.sampleTypes.some((id) => filters.sampleTypes.includes(id))
  ) {
    return false;
  }
  if (
    ignore !== "modality" &&
    filters.modalities.length > 0 &&
    !dataset.modalities.some((id) => filters.modalities.includes(id))
  ) {
    return false;
  }
  if (
    ignore !== "licence" &&
    filters.licences.length > 0 &&
    !filters.licences.includes(dataset.licence)
  ) {
    return false;
  }
  if (
    ignore !== "size" &&
    filters.sizes.length > 0 &&
    !filters.sizes.includes(sizeBucketOf(dataset.sizeGb))
  ) {
    return false;
  }
  return true;
}

export function filterDatasets(
  filters: CatalogFilters,
  lang: Lang,
  source: Dataset[] = datasets,
): Dataset[] {
  const visible = source.filter((dataset) => matches(dataset, filters));
  const sorted = [...visible].sort((a, b) => compare(a, b, filters.sort, lang));
  return sorted;
}

export function facetCount(
  filters: CatalogFilters,
  facet: Facet,
  id: string,
  source: Dataset[] = datasets,
): number {
  return source.filter((dataset) => {
    if (!matches(dataset, filters, facet)) return false;
    if (facet === "sample") return dataset.sampleTypes.includes(id as SampleTypeId);
    if (facet === "modality") return dataset.modalities.includes(id as ModalityId);
    if (facet === "licence") return dataset.licence === id;
    return sizeBucketOf(dataset.sizeGb) === id;
  }).length;
}

function compare(a: Dataset, b: Dataset, sort: SortKey, lang: Lang): number {
  const title = () =>
    a.title[lang].localeCompare(b.title[lang], lang === "fa" ? "fa" : "en");
  switch (sort) {
    case "recent":
      return b.updatedAt.localeCompare(a.updatedAt) || title();
    case "cited":
      return b.citationCount - a.citationCount || title();
    case "size":
      return b.sizeGb - a.sizeGb || title();
    case "title":
      return title();
    case "popular":
    default:
      return b.downloads - a.downloads || title();
  }
}

export function hasActiveFilters(filters: CatalogFilters): boolean {
  return (
    filters.query.trim().length > 0 ||
    filters.sampleTypes.length > 0 ||
    filters.modalities.length > 0 ||
    filters.licences.length > 0 ||
    filters.sizes.length > 0
  );
}
