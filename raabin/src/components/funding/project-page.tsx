"use client";

import Link from "next/link";
import { useState } from "react";

import { RequireSession } from "@/components/auth/require-session";
import { PledgeDialog } from "@/components/funding/pledge-dialog";
import { SupporterList } from "@/components/funding/supporter-list";
import { Avatar, SmearThumb } from "@/components/site/brand";
import {
  Breadcrumbs,
  Container,
  Notice,
  ProgressBar,
} from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { getDataset } from "@/data/datasets";
import { getProject } from "@/data/projects";
import { getResearcher } from "@/data/researchers";
import { supportersFor } from "@/data/supporters";
import { smearVariant } from "@/lib/dataset-text";
import { formatMoney, formatToman, localiseDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

const USD_PRESETS = [25, 50, 100, 250];
const TOMAN_PRESETS = [500_000, 1_000_000, 2_000_000, 5_000_000];

export function ProjectPage({ id }: { id: string }) {
  const project = getProject(id);
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);

  if (!project) return null;

  const lead = getResearcher(project.leadId);
  const collaborators = project.collaboratorIds.flatMap((personId) => {
    const person = getResearcher(personId);
    return person ? [person] : [];
  });
  const datasets = (project.datasetIds ?? []).flatMap((datasetId) => {
    const dataset = getDataset(datasetId);
    return dataset ? [dataset] : [];
  });
  const fraction = project.targetAmount === 0 ? 0 : project.raisedAmount / project.targetAmount;
  const raised = formatMoney(project.raisedAmount, lang);
  const target = formatMoney(project.targetAmount, lang);
  const entries = supportersFor(project.id);

  return (
    <RequireSession>
    <Container className="py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { href: "/", label: t.nav.home },
          { href: "/funding", label: t.funding.breadcrumb },
          { label: project.title[lang] },
        ]}
      />

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="min-w-0 space-y-4">
          <header className="border-border bg-card rounded-xl border p-4 sm:p-5">
            <div
              className="mb-4 h-2 w-16 rounded-full"
              style={{ backgroundColor: project.tint }}
              aria-hidden="true"
            />
            <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
              {project.title[lang]}
            </h1>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
              {project.summary[lang]}
            </p>
          </header>

          <section className="border-border bg-card rounded-xl border p-4 sm:p-5">
            <h2 className="text-sm font-semibold">{t.funding.aboutProject}</h2>
            <div className="mt-3 space-y-3">
              {project.description.map((paragraph) => (
                <p key={paragraph.en} className="text-sm leading-relaxed">
                  {paragraph[lang]}
                </p>
              ))}
            </div>
          </section>

          {datasets.length > 0 ? (
            <section className="border-border bg-card rounded-xl border p-4">
              <h2 className="text-sm font-semibold">{t.funding.linkedDatasets}</h2>
              <ul className="mt-3 space-y-2">
                {datasets.map((dataset) => (
                  <li key={dataset.id}>
                    <Link
                      href={`/datasets/${dataset.id}`}
                      className="hover:border-primary/50 flex items-center gap-3 rounded-lg border p-2"
                    >
                      <SmearThumb
                        plateId={dataset.id}
                        tint={dataset.tint}
                        variant={smearVariant(dataset.id)}
                        className="size-12 shrink-0 rounded-md"
                      />
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium">
                          {dataset.title[lang]}
                        </span>
                        <span className="text-muted-foreground line-clamp-2 text-xs">
                          {dataset.summary[lang]}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}

          <section className="border-border bg-card rounded-xl border p-4">
            <h2 className="text-sm font-semibold">{t.funding.updates}</h2>
            <ol className="mt-3 space-y-3">
              {project.timeline.map((step) => (
                <li key={step.period.en} className="border-s ps-3">
                  <p className="text-xs font-medium">{step.period[lang]}</p>
                  <p className="text-muted-foreground mt-0.5 text-sm">{step.milestone[lang]}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="border-border bg-card rounded-xl border p-4">
            <h2 className="text-sm font-semibold">{t.funding.expectedOutput}</h2>
            <ul className="mt-2 list-disc space-y-1 ps-4 text-sm">
              {project.expectedOutput.map((item) => (
                <li key={item.en}>{item[lang]}</li>
              ))}
            </ul>
            <h3 className="mt-4 text-sm font-semibold">{t.funding.nonFinancial}</h3>
            <ul className="mt-2 list-disc space-y-1 ps-4 text-sm">
              {project.nonFinancialNeeds.map((item) => (
                <li key={item.en}>{item[lang]}</li>
              ))}
            </ul>
            <h3 className="mt-4 text-sm font-semibold">{t.funding.incentives}</h3>
            <ul className="mt-2 list-disc space-y-1 ps-4 text-sm">
              {project.incentives.map((item) => (
                <li key={item.en}>{item[lang]}</li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="min-w-0 space-y-4 lg:sticky lg:top-28">
          <section className="border-border bg-card rounded-xl border p-4">
            <p className="text-sm">
              <span className="text-xl font-semibold tabular-nums">{raised}</span>{" "}
              <span className="text-muted-foreground">
                {t.funding.raised} {t.funding.ofTarget(target)}
              </span>
            </p>
            <ProgressBar fraction={fraction} className="mt-3" />
            <p className="text-muted-foreground mt-2 text-xs">
              {localiseDigits(t.funding.backers(project.backers), lang)}
              {" · "}
              {localiseDigits(t.funding.daysLeft(project.daysLeft), lang)}
            </p>
            <p className="text-muted-foreground mt-2 text-xs leading-relaxed">
              {t.funding.sampleMoney}
            </p>
            <Button type="button" className="mt-4 w-full" onClick={() => setOpen(true)}>
              {t.funding.support}
            </Button>
            <Notice className="mt-3" title={t.funding.notActive} body={t.funding.notActiveBody} />
          </section>

          <section className="border-border bg-card rounded-xl border p-4">
            <h2 className="text-sm font-semibold">{t.funding.tiersTitle}</h2>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{t.funding.tiersNote}</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {(lang === "fa" ? TOMAN_PRESETS : USD_PRESETS).map((amount) => (
                <Button
                  key={amount}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(true)}
                >
                  {lang === "fa" ? formatToman(amount, lang) : formatMoney(amount, lang)}
                </Button>
              ))}
            </div>
          </section>

          <section className="border-border bg-card rounded-xl border p-4">
            <h2 className="text-sm font-semibold">{t.funding.lead}</h2>
            {lead ? <PersonRow id={lead.id} /> : null}
            {collaborators.length > 0 ? (
              <>
                <h3 className="mt-4 text-sm font-semibold">{t.funding.collaborators}</h3>
                <ul className="mt-2 space-y-2">
                  {collaborators.map((person) => (
                    <li key={person.id}>
                      <PersonRow id={person.id} />
                    </li>
                  ))}
                </ul>
              </>
            ) : null}
          </section>

          <section className="border-border bg-card rounded-xl border p-4">
            <h2 className="text-sm font-semibold">{t.funding.supportersTitle}</h2>
            <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
              {t.funding.supportersNote}
            </p>
            <div className="mt-3">
              {entries.length === 0 ? (
                <p className="text-muted-foreground text-xs">{t.funding.supportersNote}</p>
              ) : (
                <SupporterList entries={entries} />
              )}
            </div>
          </section>
        </aside>
      </div>

      <PledgeDialog open={open} onOpenChange={setOpen} title={t.funding.support} />
    </Container>
    </RequireSession>
  );
}

function PersonRow({ id }: { id: string }) {
  const { lang } = useLanguage();
  const person = getResearcher(id);
  if (!person) return null;
  return (
    <Link href={`/researchers/${person.id}`} className="mt-2 flex items-center gap-2">
      <Avatar initials={person.initials} tint={person.tint} className="size-8" />
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{person.name[lang]}</span>
        <span className="text-muted-foreground block truncate text-[11px]">
          {person.affiliation[lang]}
        </span>
      </span>
    </Link>
  );
}
