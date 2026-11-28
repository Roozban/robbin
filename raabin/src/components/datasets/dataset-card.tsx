"use client";

import Link from "next/link";

import { SmearThumb, Avatar } from "@/components/site/brand";
import { FollowButton, SaveButton } from "@/components/social/actions";
import { DATASET_REVIEW_BADGES } from "@/lib/annotation-reviews";
import { Badge } from "@/components/ui/badge";
import type { Dataset } from "@/data/types";
import { licenceLabel } from "@/data/taxonomy";
import { authorsOf, smearVariant } from "@/lib/dataset-text";
import { datasetPath } from "@/lib/user-library";
import { formatCompact, formatNumber, localiseDigits, relativeTime } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * One dataset, in the same card language as a Yaakhté library tile:
 * white surface, hairline border, violet edge on hover, thumb on top.
 *
 * The author row sits outside the title link so Follow is its own control,
 * the way a profile chip works on a feed.
 */
export function DatasetCard({ dataset }: { dataset: Dataset }) {
  const { t, lang } = useLanguage();
  const authors = authorsOf(dataset);
  const lead = authors[0];
  const title = dataset.title[lang];
  const licence = licenceLabel(dataset.licence)[lang];

  return (
    <article className="border-border bg-card hover:border-primary/50 relative flex h-full min-w-0 flex-col overflow-hidden rounded-xl border transition hover:shadow-sm">
      <SaveButton
        dataset={dataset}
        className="absolute end-2 top-2 z-10 shadow-sm"
      />
      <Link
        href={datasetPath(dataset.id)}
        className="focus-visible:ring-ring block rounded-t-xl focus-visible:ring-2 focus-visible:outline-none"
      >
        <SmearThumb
          tint={dataset.tint}
          variant={smearVariant(dataset.id)}
          plateId={dataset.id}
          className="aspect-video w-full"
        />
        <div className="px-3 pt-2.5 pb-2">
          <Badge variant="secondary">{licence}</Badge>
          {DATASET_REVIEW_BADGES[dataset.id] ? (
            <Badge variant="outline" className="ms-1">
              {t.review.badge(
                DATASET_REVIEW_BADGES[dataset.id].experts,
                `${formatNumber(Math.round(DATASET_REVIEW_BADGES[dataset.id].agreement * 100), lang)}%`,
              )}
            </Badge>
          ) : null}
          <h2 className="mt-1.5 line-clamp-2 text-sm font-medium">{title}</h2>
          <p className="text-muted-foreground mt-1 line-clamp-2 text-xs leading-relaxed">
            {dataset.summary[lang]}
          </p>
        </div>
      </Link>

      {lead ? (
        <div className="mt-auto flex items-center gap-2 border-t px-3 py-2">
          <Link
            href={`/researchers/${lead.id}`}
            className="focus-visible:ring-ring shrink-0 rounded-full focus-visible:ring-2 focus-visible:outline-none"
            aria-label={lead.name[lang]}
          >
            <Avatar initials={lead.initials} tint={lead.tint} className="size-7" />
          </Link>
          <Link
            href={`/researchers/${lead.id}`}
            className="min-w-0 flex-1 rounded-md focus-visible:outline-none"
          >
            <span className="block truncate text-xs font-medium">
              {lead.name[lang]}
            </span>
            <span className="text-muted-foreground block truncate text-[11px]">
              {lead.affiliation[lang]}
            </span>
          </Link>
          {authors.length > 1 ? (
            <span className="flex shrink-0">
              {authors.slice(1, 3).map((person, index) => (
                <Link
                  key={person.id}
                  href={`/researchers/${person.id}`}
                  aria-label={person.name[lang]}
                  className={cn(
                    "focus-visible:ring-ring rounded-full focus-visible:ring-2 focus-visible:outline-none",
                    index > 0 && "-ms-1.5",
                  )}
                >
                  <Avatar
                    initials={person.initials}
                    tint={person.tint}
                    className="ring-card size-6 text-[10px] ring-2"
                  />
                </Link>
              ))}
            </span>
          ) : null}
          <FollowButton person={lead} />
        </div>
      ) : null}

      <ul className="text-muted-foreground flex flex-wrap gap-x-3 gap-y-1 border-t px-3 py-2 text-[11px]">
        <li>
          <span className="text-foreground font-medium tabular-nums">
            {formatCompact(dataset.downloads, lang)}
          </span>{" "}
          {t.datasets.downloads}
        </li>
        <li>
          <span className="text-foreground font-medium tabular-nums">
            {formatCompact(dataset.citationCount, lang)}
          </span>{" "}
          {t.dataset.statCitations}
        </li>
        <li>{localiseDigits(t.social.comments(0), lang)}</li>
        <li>{t.datasets.updated(relativeTime(dataset.updatedAt, lang, t))}</li>
      </ul>
    </article>
  );
}
