import { citationsFor } from "@/data/citations";
import { datasetsByAuthor } from "@/data/datasets";
import { projectsFor } from "@/data/projects";
import { getResearcher } from "@/data/researchers";
import type { Citation, Dataset, FundingProject, Researcher } from "@/data/types";

/**
 * Everything a researcher profile renders, gathered in one place.
 *
 * The page should not reach into datasets, citations and projects on its
 * own. A later API can return this same shape.
 */
export interface ProfilePublication {
  citation: Citation;
  dataset: Dataset;
}

export interface ProfileActivity {
  id: string;
  at: string;
  kind: "published" | "updated" | "annotation";
  dataset?: Dataset;
  label?: { en: string; fa: string };
}

export interface ResearcherProfile {
  person: Researcher;
  datasets: Dataset[];
  collaborators: Researcher[];
  publications: ProfilePublication[];
  projects: FundingProject[];
  /** Sum of the citation counts on `datasets`, not a personal bibliography. */
  citationCount: number;
  activity: ProfileActivity[];
}

export function buildProfile(person: Researcher): ResearcherProfile {
  const datasets = datasetsByAuthor(person.id);
  const collaboratorIds = new Set<string>();
  for (const dataset of datasets) {
    for (const authorId of dataset.authorIds) {
      if (authorId !== person.id) collaboratorIds.add(authorId);
    }
  }

  const publications = datasets.flatMap((dataset) =>
    citationsFor(dataset.id).map((citation) => ({ citation, dataset })),
  );

  const activity: ProfileActivity[] = [];
  for (const dataset of datasets) {
    activity.push({
      id: `${dataset.id}-published`,
      at: dataset.publishedAt,
      kind: "published",
      dataset,
    });
    if (dataset.updatedAt !== dataset.publishedAt) {
      activity.push({
        id: `${dataset.id}-updated`,
        at: dataset.updatedAt,
        kind: "updated",
        dataset,
      });
    }
  }
  for (const project of person.annotationProjects) {
    activity.push({
      id: project.id,
      at: project.updatedAt,
      kind: "annotation",
      label: project.name,
    });
  }
  activity.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));

  return {
    person,
    datasets,
    collaborators: [...collaboratorIds].flatMap((id) => {
      const collaborator = getResearcher(id);
      return collaborator ? [collaborator] : [];
    }),
    publications,
    projects: projectsFor(person.id),
    citationCount: datasets.reduce((sum, dataset) => sum + dataset.citationCount, 0),
    activity: activity.slice(0, 8),
  };
}
