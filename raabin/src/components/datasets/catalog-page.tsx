"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import {
  facetCount,
  filterDatasets,
  hasActiveFilters,
  type CatalogFilters,
  type SortKey,
} from "@/components/datasets/catalog-query";
import { DatasetCard } from "@/components/datasets/dataset-card";
import { Container, PageHeader } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { licences, modalities, sampleTypes, sizeBuckets } from "@/data/taxonomy";
import type { LicenceId, ModalityId, SampleTypeId } from "@/data/types";
import type { SizeBucketId } from "@/data/taxonomy";
import { formatNumber, localiseDigits } from "@/lib/format";
import { publicDatasets, useUserLibrary } from "@/lib/user-library";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const SORTS: SortKey[] = ["popular", "recent", "cited", "size", "title"];

const INITIAL: CatalogFilters = {
  query: "",
  sort: "popular",
  sampleTypes: [],
  modalities: [],
  licences: [],
  sizes: [],
};

export function CatalogPage() {
  const { t, lang } = useLanguage();
  const [filters, setFilters] = useState<CatalogFilters>(INITIAL);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const library = useUserLibrary();
  const source = publicDatasets(library?.username ?? "");
  const results = useMemo(
    () => filterDatasets(filters, lang, source),
    [filters, lang, source],
  );

  const sortLabel: Record<SortKey, string> = {
    popular: t.datasets.sortPopular,
    recent: t.datasets.sortRecent,
    cited: t.datasets.sortCited,
    size: t.datasets.sortSizeDesc,
    title: t.datasets.sortTitle,
  };

  const sizeLabel: Record<SizeBucketId, string> = {
    small: t.datasets.sizeUnder1,
    medium: t.datasets.size1to10,
    large: t.datasets.sizeOver10,
  };

  const activeCount =
    filters.sampleTypes.length +
    filters.modalities.length +
    filters.licences.length +
    filters.sizes.length;

  function toggle<T extends string>(key: "sampleTypes" | "modalities" | "licences" | "sizes", id: T) {
    setFilters((current) => {
      const list = current[key] as string[];
      const next = list.includes(id)
        ? list.filter((item) => item !== id)
        : [...list, id];
      return { ...current, [key]: next };
    });
  }

  const rail = (
    <FilterRail
      filters={filters}
      source={source}
      sizeLabel={sizeLabel}
      onToggleSample={(id) => toggle("sampleTypes", id)}
      onToggleModality={(id) => toggle("modalities", id)}
      onToggleLicence={(id) => toggle("licences", id)}
      onToggleSize={(id) => toggle("sizes", id)}
      onClear={() =>
        setFilters((current) => ({
          ...current,
          sampleTypes: [],
          modalities: [],
          licences: [],
          sizes: [],
        }))
      }
    />
  );

  return (
    <>
      <PageHeader title={t.datasets.title} subtitle={t.datasets.subtitle}>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{t.datasets.searchLabel}</span>
            <Search className="text-muted-foreground pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2" />
            <Input
              value={filters.query}
              onChange={(event) =>
                setFilters((current) => ({ ...current, query: event.target.value }))
              }
              placeholder={t.datasets.search}
              className="bg-card h-9 ps-8"
            />
          </label>
          <label className="flex items-center gap-2">
            <span className="text-muted-foreground shrink-0 text-xs">
              {t.datasets.sortBy}
            </span>
            <select
              value={filters.sort}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  sort: event.target.value as SortKey,
                }))
              }
              className="border-input bg-card h-9 rounded-lg border px-2.5 text-sm"
            >
              {SORTS.map((key) => (
                <option key={key} value={key}>
                  {sortLabel[key]}
                </option>
              ))}
            </select>
          </label>
          <Button
            type="button"
            variant="outline"
            className="bg-card lg:hidden"
            aria-expanded={filtersOpen}
            onClick={() => setFiltersOpen((open) => !open)}
          >
            <SlidersHorizontal />
            {t.datasets.showFilters}
            {activeCount > 0 ? (
              <span className="bg-primary text-primary-foreground rounded-full px-1.5 text-[11px] tabular-nums">
                {formatNumber(activeCount, lang)}
              </span>
            ) : null}
          </Button>
        </div>
      </PageHeader>

      <Container className="py-6">
        <div className="lg:grid lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start lg:gap-6">
          <div className={cn("mb-4 lg:mb-0", filtersOpen ? "block" : "hidden lg:block")}>
            {rail}
          </div>

          <div className="min-w-0">
            <p className="text-muted-foreground mb-3 text-xs" aria-live="polite">
              {localiseDigits(t.datasets.resultCount(results.length), lang)}
            </p>

            {results.length === 0 ? (
              <div className="border-border bg-card rounded-xl border border-dashed px-6 py-16 text-center">
                <p className="text-sm font-medium">{t.datasets.emptyTitle}</p>
                <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-xs">
                  {t.datasets.emptyBody}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setFilters(INITIAL)}
                >
                  {t.datasets.emptyAction}
                </Button>
              </div>
            ) : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-4 sm:grid-cols-2">
                {results.map((dataset) => (
                  <li key={dataset.id} className="min-w-0">
                    <DatasetCard dataset={dataset} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Container>
    </>
  );
}

function FilterRail({
  filters,
  source,
  sizeLabel,
  onToggleSample,
  onToggleModality,
  onToggleLicence,
  onToggleSize,
  onClear,
}: {
  filters: CatalogFilters;
  source: ReturnType<typeof publicDatasets>;
  sizeLabel: Record<SizeBucketId, string>;
  onToggleSample: (id: SampleTypeId) => void;
  onToggleModality: (id: ModalityId) => void;
  onToggleLicence: (id: LicenceId) => void;
  onToggleSize: (id: SizeBucketId) => void;
  onClear: () => void;
}) {
  const { t, lang } = useLanguage();
  const active = hasActiveFilters({ ...filters, query: "" });

  return (
    <div className="border-border bg-card rounded-xl border p-3 lg:sticky lg:top-28">
      <div className="flex items-center justify-between gap-2 px-1">
        <h2 className="text-sm font-semibold">{t.datasets.filters}</h2>
        {active ? (
          <button
            type="button"
            onClick={onClear}
            className="text-primary text-xs font-medium hover:underline"
          >
            {t.datasets.clearFilters}
          </button>
        ) : null}
      </div>

      <FilterGroup title={t.datasets.filterSampleType}>
        {sampleTypes.map((item) => (
          <FilterOption
            key={item.id}
            label={item.label[lang]}
            checked={filters.sampleTypes.includes(item.id)}
            count={facetCount(filters, "sample", item.id, source)}
            onChange={() => onToggleSample(item.id)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title={t.datasets.filterModality}>
        {modalities.map((item) => (
          <FilterOption
            key={item.id}
            label={item.label[lang]}
            checked={filters.modalities.includes(item.id)}
            count={facetCount(filters, "modality", item.id, source)}
            onChange={() => onToggleModality(item.id)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title={t.datasets.filterLicence}>
        {licences.map((item) => (
          <FilterOption
            key={item.id}
            label={item.label[lang]}
            checked={filters.licences.includes(item.id)}
            count={facetCount(filters, "licence", item.id, source)}
            onChange={() => onToggleLicence(item.id)}
          />
        ))}
      </FilterGroup>
      <FilterGroup title={t.datasets.filterSize}>
        {sizeBuckets.map((item) => (
          <FilterOption
            key={item.id}
            label={sizeLabel[item.id]}
            checked={filters.sizes.includes(item.id)}
            count={facetCount(filters, "size", item.id, source)}
            onChange={() => onToggleSize(item.id)}
          />
        ))}
      </FilterGroup>
    </div>
  );
}

function FilterGroup({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <fieldset className="mt-3 border-t pt-3">
      <legend className="px-1 text-xs font-semibold">{title}</legend>
      <div className="mt-1.5 space-y-0.5">{children}</div>
    </fieldset>
  );
}

function FilterOption({
  label,
  checked,
  count,
  onChange,
}: {
  label: string;
  checked: boolean;
  count: number;
  onChange: () => void;
}) {
  const { lang } = useLanguage();
  const disabled = count === 0 && !checked;

  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-2 rounded-lg px-1 py-1 text-xs",
        disabled ? "cursor-not-allowed opacity-45" : "hover:bg-muted",
      )}
    >
      <input
        type="checkbox"
        className="accent-primary size-3.5"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
      />
      <span className="min-w-0 flex-1">{label}</span>
      <span className="text-muted-foreground tabular-nums">
        {formatNumber(count, lang)}
      </span>
    </label>
  );
}
