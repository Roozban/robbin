"use client";

import Link from "next/link";

import { Avatar } from "@/components/site/brand";
import { getProject } from "@/data/projects";
import { getResearcher } from "@/data/researchers";
import type { SampleSupport } from "@/data/supporters";
import { formatMoney, relativeTime } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";

export function SupporterList({ entries }: { entries: SampleSupport[] }) {
  const { t, lang } = useLanguage();

  return (
    <ol className="space-y-3">
      {entries.map((entry) => {
        const person = getResearcher(entry.personId);
        if (!person) return null;
        const verb =
          entry.kind === "platform"
            ? t.funding.supportedPlatform
            : entry.kind === "project"
              ? t.funding.supportedProject
              : t.funding.supportedResearcher;
        const project = entry.projectId ? getProject(entry.projectId) : undefined;
        const researcher = entry.researcherId
          ? getResearcher(entry.researcherId)
          : undefined;

        return (
          <li key={entry.id} className="flex items-start gap-3">
            <Link
              href={`/researchers/${person.id}`}
              aria-label={person.name[lang]}
              className="shrink-0 rounded-full"
            >
              <Avatar initials={person.initials} tint={person.tint} className="size-9" />
            </Link>
            <div className="min-w-0">
              <p className="text-sm">
                <Link href={`/researchers/${person.id}`} className="font-semibold hover:underline">
                  {person.name[lang]}
                </Link>{" "}
                {verb}
                {project ? (
                  <>
                    {" "}
                    <Link href={`/funding/${project.id}`} className="font-medium hover:underline">
                      {project.title[lang]}
                    </Link>
                  </>
                ) : null}
                {researcher ? (
                  <>
                    {" "}
                    <Link
                      href={`/researchers/${researcher.id}`}
                      className="font-medium hover:underline"
                    >
                      {researcher.name[lang]}
                    </Link>
                  </>
                ) : null}
              </p>
              <p className="text-muted-foreground text-xs">
                <span className="tabular-nums">{formatMoney(entry.amountUsd, lang)}</span>
                {" · "}
                <time dateTime={entry.at}>{relativeTime(entry.at, lang, t)}</time>
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
