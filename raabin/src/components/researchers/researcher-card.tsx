"use client";

import Link from "next/link";

import { Avatar } from "@/components/site/brand";
import { FollowButton } from "@/components/social/actions";
import { buildProfile } from "@/lib/researcher-profile";
import { formatCompact } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import type { Researcher } from "@/data/types";

/** Directory tile: identity, affiliation, sample stats, and follow. */
export function ResearcherCard({ person }: { person: Researcher }) {
  const { t, lang } = useLanguage();
  const profile = buildProfile(person);

  return (
    <article className="border-border bg-card hover:border-primary/50 flex h-full min-w-0 flex-col rounded-xl border p-3 transition hover:shadow-sm">
      <div className="flex items-start gap-3">
        <Link
          href={`/researchers/${person.id}`}
          aria-label={person.name[lang]}
          className="focus-visible:ring-ring shrink-0 rounded-full focus-visible:ring-2 focus-visible:outline-none"
        >
          <Avatar initials={person.initials} tint={person.tint} className="size-12 text-sm" />
        </Link>
        <div className="min-w-0 flex-1">
          <Link
            href={`/researchers/${person.id}`}
            className="block truncate text-sm font-semibold hover:underline"
          >
            {person.name[lang]}
          </Link>
          <p className="text-muted-foreground truncate text-xs">{person.title[lang]}</p>
          <p className="text-muted-foreground truncate text-xs">{person.affiliation[lang]}</p>
          <p className="text-muted-foreground truncate text-[11px]">{person.location[lang]}</p>
        </div>
        <FollowButton person={person} />
      </div>
      <ul className="text-muted-foreground mt-3 flex flex-wrap gap-x-3 gap-y-1 border-t pt-2 text-[11px]">
        <li>
          <span className="text-foreground font-medium tabular-nums">
            {formatCompact(profile.datasets.length, lang)}
          </span>{" "}
          {t.researcher.datasetsPublished}
        </li>
        <li>
          <span className="text-foreground font-medium tabular-nums">
            {formatCompact(person.stats.views, lang)}
          </span>{" "}
          {t.researcher.views}
        </li>
        <li>
          <span className="text-foreground font-medium tabular-nums">
            {formatCompact(person.stats.followers, lang)}
          </span>{" "}
          {t.researcher.statFollowers}
        </li>
      </ul>
    </article>
  );
}
