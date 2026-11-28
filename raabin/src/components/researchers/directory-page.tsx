"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

import {
  affiliationCount,
  affiliationOptions,
  areaCount,
  areaOptions,
  filterResearchers,
  type DirectoryFilters,
} from "@/components/researchers/directory-query";
import { ResearcherCard } from "@/components/researchers/researcher-card";
import { Container, PageHeader } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatNumber, localiseDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const INITIAL: DirectoryFilters = { query: "", areas: [], affiliations: [] };

export function DirectoryPage() {
  const { t, lang } = useLanguage();
  const [filters, setFilters] = useState<DirectoryFilters>(INITIAL);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const areas = useMemo(() => areaOptions(), []);
  const affiliations = useMemo(() => affiliationOptions(), []);
  const results = useMemo(
    () => filterResearchers(filters, lang),
    [filters, lang],
  );

  function toggle(key: "areas" | "affiliations", id: string) {
    setFilters((current) => {
      const list = current[key];
      const next = list.includes(id)
        ? list.filter((item) => item !== id)
        : [...list, id];
      return { ...current, [key]: next };
    });
  }

  const activeCount = filters.areas.length + filters.affiliations.length;

  return (
    <>
      <PageHeader title={t.researcher.directoryTitle} subtitle={t.researcher.directorySubtitle}>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">{t.researcher.searchLabel}</span>
            <Search className="text-muted-foreground pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2" />
            <Input
              value={filters.query}
              onChange={(event) =>
                setFilters((current) => ({ ...current, query: event.target.value }))
              }
              placeholder={t.researcher.search}
              className="bg-card h-9 ps-8"
            />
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
            <div className="border-border bg-card rounded-xl border p-3 lg:sticky lg:top-28">
              <div className="flex items-center justify-between gap-2 px-1">
                <h2 className="text-sm font-semibold">{t.datasets.filters}</h2>
                {activeCount > 0 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setFilters((current) => ({ ...current, areas: [], affiliations: [] }))
                    }
                    className="text-primary text-xs font-medium hover:underline"
                  >
                    {t.researcher.clearFilters}
                  </button>
                ) : null}
              </div>
              <FilterGroup title={t.researcher.filterArea}>
                {areas.map((area) => (
                  <FilterOption
                    key={area.id}
                    label={area.label[lang]}
                    checked={filters.areas.includes(area.id)}
                    count={areaCount(filters, area.id)}
                    onChange={() => toggle("areas", area.id)}
                  />
                ))}
              </FilterGroup>
              <FilterGroup title={t.researcher.filterAffiliation}>
                {affiliations.map((item) => (
                  <FilterOption
                    key={item.id}
                    label={item.label[lang]}
                    checked={filters.affiliations.includes(item.id)}
                    count={affiliationCount(filters, item.id)}
                    onChange={() => toggle("affiliations", item.id)}
                  />
                ))}
              </FilterGroup>
            </div>
          </div>

          <div className="min-w-0">
            <p className="text-muted-foreground mb-3 text-xs" aria-live="polite">
              {localiseDigits(t.researcher.resultCount(results.length), lang)}
            </p>
            {results.length === 0 ? (
              <div className="border-border bg-card rounded-xl border border-dashed px-6 py-16 text-center">
                <p className="text-sm font-medium">{t.researcher.emptyTitle}</p>
                <p className="text-muted-foreground mx-auto mt-1 max-w-sm text-xs">
                  {t.researcher.emptyBody}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setFilters(INITIAL)}
                >
                  {t.researcher.emptyAction}
                </Button>
              </div>
            ) : (
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                {results.map((person) => (
                  <li key={person.id} className="min-w-0">
                    <ResearcherCard person={person} />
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
      <span className="text-muted-foreground tabular-nums">{formatNumber(count, lang)}</span>
    </label>
  );
}
