import { researchers } from "@/data/researchers";
import type { Researcher } from "@/data/types";
import type { Lang } from "@/lib/i18n";

export interface DirectoryFilters {
  query: string;
  areas: string[];
  affiliations: string[];
}

export interface FilterOption {
  id: string;
  label: { en: string; fa: string };
}

export function areaOptions(): FilterOption[] {
  const seen = new Map<string, FilterOption>();
  for (const person of researchers) {
    for (const skill of person.expertise) {
      if (!seen.has(skill.area.en)) {
        seen.set(skill.area.en, { id: skill.area.en, label: skill.area });
      }
    }
  }
  return [...seen.values()].sort((a, b) => a.label.en.localeCompare(b.label.en));
}

export function affiliationOptions(): FilterOption[] {
  const seen = new Map<string, FilterOption>();
  for (const person of researchers) {
    if (!seen.has(person.affiliation.en)) {
      seen.set(person.affiliation.en, {
        id: person.affiliation.en,
        label: person.affiliation,
      });
    }
  }
  return [...seen.values()].sort((a, b) => a.label.en.localeCompare(b.label.en));
}

function haystack(person: Researcher): string {
  return [
    person.name.en,
    person.name.fa,
    person.title.en,
    person.title.fa,
    person.affiliation.en,
    person.affiliation.fa,
    person.location.en,
    person.location.fa,
    person.bio.en,
    person.bio.fa,
    ...person.expertise.flatMap((skill) => [skill.area.en, skill.area.fa]),
  ]
    .join("\n")
    .toLowerCase();
}

export function filterResearchers(
  filters: DirectoryFilters,
  lang: Lang,
): Researcher[] {
  const query = filters.query.trim().toLowerCase();
  return researchers
    .filter((person) => {
      if (query && !haystack(person).includes(query)) return false;
      if (
        filters.areas.length > 0 &&
        !person.expertise.some((skill) => filters.areas.includes(skill.area.en))
      ) {
        return false;
      }
      if (
        filters.affiliations.length > 0 &&
        !filters.affiliations.includes(person.affiliation.en)
      ) {
        return false;
      }
      return true;
    })
    .sort((a, b) =>
      a.name[lang].localeCompare(b.name[lang], lang === "fa" ? "fa" : "en"),
    );
}

export function areaCount(filters: DirectoryFilters, area: string): number {
  return researchers.filter((person) => {
    if (
      filters.affiliations.length > 0 &&
      !filters.affiliations.includes(person.affiliation.en)
    ) {
      return false;
    }
    const query = filters.query.trim().toLowerCase();
    if (query && !haystack(person).includes(query)) return false;
    return person.expertise.some((skill) => skill.area.en === area);
  }).length;
}

export function affiliationCount(
  filters: DirectoryFilters,
  affiliation: string,
): number {
  return researchers.filter((person) => {
    if (
      filters.areas.length > 0 &&
      !person.expertise.some((skill) => filters.areas.includes(skill.area.en))
    ) {
      return false;
    }
    const query = filters.query.trim().toLowerCase();
    if (query && !haystack(person).includes(query)) return false;
    return person.affiliation.en === affiliation;
  }).length;
}
