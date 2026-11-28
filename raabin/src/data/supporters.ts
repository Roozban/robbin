/**
 * Sample supporter rows for the funding preview.
 *
 * Every person id is a fictional profile from `researchers.ts`. The amounts
 * are not donations, and they are not a ledger for the project totals.
 */

export type SupportKind = "platform" | "project" | "researcher";

export interface SampleSupport {
  id: string;
  personId: string;
  kind: SupportKind;
  /** Set when `kind` is `project`. */
  projectId?: string;
  /** Set when `kind` is `researcher`. */
  researcherId?: string;
  /** US dollars, matching the fixture project currency. */
  amountUsd: number;
  at: string;
}

export const supporters: SampleSupport[] = [
  {
    id: "s-1",
    personId: "a-mehregan",
    kind: "platform",
    amountUsd: 50,
    at: "2026-11-18",
  },
  {
    id: "s-2",
    personId: "sh-vafaei",
    kind: "project",
    projectId: "fp-paediatric-atlas",
    amountUsd: 100,
    at: "2026-11-12",
  },
  {
    id: "s-3",
    personId: "m-solhjou",
    kind: "researcher",
    researcherId: "n-daneshvar",
    amountUsd: 25,
    at: "2026-11-04",
  },
  {
    id: "s-4",
    personId: "k-partovi",
    kind: "project",
    projectId: "fp-open-benchmark",
    amountUsd: 75,
    at: "2026-10-22",
  },
  {
    id: "s-5",
    personId: "b-nikfar",
    kind: "platform",
    amountUsd: 40,
    at: "2026-10-09",
  },
  {
    id: "s-6",
    personId: "n-daneshvar",
    kind: "project",
    projectId: "fp-field-microscopy",
    amountUsd: 60,
    at: "2026-09-28",
  },
  {
    id: "s-7",
    personId: "a-mehregan",
    kind: "project",
    projectId: "fp-marrow-scanner",
    amountUsd: 120,
    at: "2026-09-14",
  },
  {
    id: "s-8",
    personId: "sh-vafaei",
    kind: "researcher",
    researcherId: "m-solhjou",
    amountUsd: 30,
    at: "2026-08-30",
  },
];

export function supportersFor(projectId: string): SampleSupport[] {
  return supporters.filter((entry) => entry.projectId === projectId);
}
