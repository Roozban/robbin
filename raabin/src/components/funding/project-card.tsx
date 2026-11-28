"use client";

import Link from "next/link";

import { ProgressBar } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import type { FundingProject } from "@/data/types";
import { formatMoney, localiseDigits } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

export function ProjectCard({ project }: { project: FundingProject }) {
  const { t, lang } = useLanguage();
  const fraction = project.targetAmount === 0 ? 0 : project.raisedAmount / project.targetAmount;
  const raised = formatMoney(project.raisedAmount, lang);
  const target = formatMoney(project.targetAmount, lang);

  return (
    <article className="border-border bg-card hover:border-primary/50 flex h-full min-w-0 flex-col rounded-xl border p-4 transition hover:shadow-sm">
      <div
        className="mb-3 h-2 rounded-full"
        style={{ backgroundColor: project.tint }}
        aria-hidden="true"
      />
      <h3 className="text-base font-semibold">
        <Link href={`/funding/${project.id}`} className="hover:underline">
          {project.title[lang]}
        </Link>
      </h3>
      <p className="text-muted-foreground mt-1 line-clamp-3 flex-1 text-sm leading-relaxed">
        {project.summary[lang]}
      </p>
      <ProgressBar fraction={fraction} className="mt-4" />
      <p className="mt-2 text-sm">
        <span className="font-semibold tabular-nums">{raised}</span>{" "}
        <span className="text-muted-foreground">
          {t.funding.raised} {t.funding.ofTarget(target)}
        </span>
      </p>
      <p className="text-muted-foreground mt-1 text-xs">
        {localiseDigits(t.funding.backers(project.backers), lang)}
        {" · "}
        {localiseDigits(t.funding.daysLeft(project.daysLeft), lang)}
      </p>
      <Button asChild variant="outline" size="sm" className="mt-3 w-fit">
        <Link href={`/funding/${project.id}`}>{t.funding.viewProject}</Link>
      </Button>
    </article>
  );
}
