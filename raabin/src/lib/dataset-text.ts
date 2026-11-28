import { datasets } from "@/data/datasets";
import { getResearcher } from "@/data/researchers";
import type { Dataset, Researcher } from "@/data/types";
import type { Lang } from "@/lib/i18n";

export function authorsOf(dataset: Dataset): Researcher[] {
  return dataset.authorIds.flatMap((id) => {
    const person = getResearcher(id);
    return person ? [person] : [];
  });
}

/**
 * Text placed on the clipboard by Cite.
 *
 * A published reference is copied as printed. Datasets without one get a
 * short sample line, and the page says that line is not a paper.
 */
export function citationText(dataset: Dataset, lang: Lang): string {
  if (dataset.reference) return dataset.reference.text;
  const names = authorsOf(dataset)
    .map((person) => person.name[lang])
    .join(lang === "fa" ? "، " : ", ");
  return `${names}. ${dataset.title[lang]}. DOI: ${dataset.doi}`;
}

export type ActivityKind = "updated" | "published";

export interface ActivityItem {
  id: string;
  at: string;
  kind: ActivityKind;
  dataset: Dataset;
  author: Researcher;
}

/** Publishes and updates, newest first, taken only from the fixtures. */
export function recentActivity(limit = 6): ActivityItem[] {
  const items: ActivityItem[] = [];
  for (const dataset of datasets) {
    const author = authorsOf(dataset)[0];
    if (!author) continue;
    items.push({
      id: `${dataset.id}-published`,
      at: dataset.publishedAt,
      kind: "published",
      dataset,
      author,
    });
    if (dataset.updatedAt !== dataset.publishedAt) {
      items.push({
        id: `${dataset.id}-updated`,
        at: dataset.updatedAt,
        kind: "updated",
        dataset,
        author,
      });
    }
  }
  return items
    .sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0))
    .slice(0, limit);
}

/** Stable thumb offset so the same dataset always shows the same plate. */
export function smearVariant(id: string): number {
  return id.split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
}
