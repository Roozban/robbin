"use client";

import Link from "next/link";
import { Check } from "lucide-react";

import { DatasetCard } from "@/components/datasets/dataset-card";
import { SmearThumb, YakhteMark, Avatar } from "@/components/site/brand";
import {
  Container,
  NumberStat,
  SectionHeading,
} from "@/components/site/page-parts";
import { FollowButton } from "@/components/social/actions";
import { Button } from "@/components/ui/button";
import { datasets, ecosystemStats, featuredDatasets } from "@/data/datasets";
import { recentActivity, smearVariant } from "@/lib/dataset-text";
import { formatCompact, relativeTime } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { PublishLink } from "@/components/auth/publish-link";
import { YakhteLink } from "@/components/auth/yakhte-link";
import { DemoNote } from "@/components/site/demo-note";
import { useDemoSession } from "@/lib/demo-session";

/**
 * The home page is built around the dataset catalog: a flagship collection,
 * the sample ecosystem figures, a feed of fixture updates, and a ranking.
 */
export function HomePage() {
  const { t, lang } = useLanguage();
  const session = useDemoSession();
  const featured = featuredDatasets();
  const flagship = [...featured].sort((a, b) => b.downloads - a.downloads)[0];
  const activity = recentActivity(6);
  const ranking = [...datasets]
    .sort((a, b) => b.downloads - a.downloads)
    .slice(0, 5);

  return (
    <>
      <section className="cell-field border-b">
        <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div>
            <p className="text-primary text-sm font-medium">{t.home.heroEyebrow}</p>
            <h1 className="font-heading mt-3 max-w-xl text-3xl font-semibold tracking-tight sm:text-5xl sm:leading-[1.12]">
              {t.home.heroTitle}
            </h1>
            <p className="text-muted-foreground mt-4 max-w-xl text-sm leading-relaxed sm:text-base">
              {t.home.heroBody}
            </p>
            <div className="mt-6 flex flex-wrap gap-2">
              <Button asChild size="lg">
                <Link href="/datasets">{t.home.heroPrimary}</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-card">
                <PublishLink>{t.home.heroSecondary}</PublishLink>
              </Button>
            </div>
          </div>
          {flagship ? (
            <div className="min-w-0">
              <DatasetCard dataset={flagship} />
            </div>
          ) : null}
        </Container>
      </section>

      <Container className="py-8">
        <h2 className="text-sm font-semibold">{t.home.statsTitle}</h2>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard value={ecosystemStats.datasets} label={t.home.statDatasets} />
          <StatCard value={ecosystemStats.downloads} label={t.home.statDownloads} />
          <StatCard value={ecosystemStats.citations} label={t.home.statCitations} />
          <StatCard value={ecosystemStats.countries} label={t.home.statCountries} />
          <StatCard value={ecosystemStats.researchers} label={t.home.statResearchers} />
        </div>
        <DemoNote className="mt-2" />
      </Container>

      <Container className="grid grid-cols-[minmax(0,1fr)] items-start gap-8 pb-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section className="min-w-0">
          <SectionHeading title={t.home.activityTitle} body={t.home.activityBody} />
          <ol className="mt-4 space-y-3">
            {activity.map((item) => (
              <li
                key={item.id}
                className="border-border bg-card rounded-xl border p-3 sm:p-4"
              >
                <div className="flex items-start gap-3">
                  <Link
                    href={`/researchers/${item.author.id}`}
                    aria-label={item.author.name[lang]}
                    className="shrink-0 rounded-full"
                  >
                    <Avatar
                      initials={item.author.initials}
                      tint={item.author.tint}
                      className="size-10"
                    />
                  </Link>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Link
                          href={`/researchers/${item.author.id}`}
                          className="text-sm font-semibold hover:underline"
                        >
                          {item.author.name[lang]}
                        </Link>
                        <p className="text-muted-foreground truncate text-xs">
                          {item.author.affiliation[lang]}
                        </p>
                      </div>
                      <FollowButton person={item.author} />
                    </div>
                    <p className="mt-2 text-sm">
                      {item.kind === "updated"
                        ? t.home.activityUpdated
                        : t.home.activityPublished}
                      <span className="text-muted-foreground">
                        {" · "}
                        <time dateTime={item.at}>
                          {relativeTime(item.at, lang, t)}
                        </time>
                      </span>
                    </p>
                    <Link
                      href={`/datasets/${item.dataset.id}`}
                      className="hover:border-primary/50 mt-3 flex min-w-0 items-center gap-3 rounded-lg border p-2 transition"
                    >
                      <SmearThumb
                        plateId={item.dataset.id}
                        tint={item.dataset.tint}
                        variant={smearVariant(item.dataset.id)}
                        className="size-14 shrink-0 rounded-md"
                      />
                      <span className="min-w-0">
                        <span className="line-clamp-1 text-sm font-medium">
                          {item.dataset.title[lang]}
                        </span>
                        <span className="text-muted-foreground line-clamp-2 text-xs">
                          {item.dataset.summary[lang]}
                        </span>
                      </span>
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <aside className="min-w-0 space-y-4">
          <section className="border-border bg-card rounded-xl border p-3">
            <h2 className="text-sm font-semibold">{t.home.rankingTitle}</h2>
            <p className="text-muted-foreground mt-1 text-xs">{t.home.rankingBody}</p>
            <ol className="mt-3 space-y-1">
              {ranking.map((dataset, index) => (
                <li key={dataset.id}>
                  <Link
                    href={`/datasets/${dataset.id}`}
                    className="hover:bg-muted flex items-center gap-2 rounded-lg p-1.5"
                  >
                    <span className="text-muted-foreground w-5 text-center text-sm font-semibold tabular-nums">
                      <span className="sr-only">
                        {t.social.rank(index + 1)}{" "}
                      </span>
                      {formatCompact(index + 1, lang)}
                    </span>
                    <SmearThumb
                      plateId={dataset.id}
                      tint={dataset.tint}
                      variant={smearVariant(dataset.id)}
                      className="size-10 shrink-0 rounded-md"
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">
                        {dataset.title[lang]}
                      </span>
                      <span className="text-muted-foreground text-[11px]">
                        {formatCompact(dataset.downloads, lang)} {t.datasets.downloads}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
            <Button asChild variant="ghost" size="sm" className="mt-2 w-full">
              <Link href="/datasets">{t.home.featuredAll}</Link>
            </Button>
          </section>
        </aside>
      </Container>

      <Container className="py-8">
        <SectionHeading
          title={t.home.featuredTitle}
          body={t.home.featuredBody}
          action={
            <Button asChild variant="outline" size="sm" className="bg-card">
              <Link href="/datasets">{t.home.featuredAll}</Link>
            </Button>
          }
        />
        <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-3">
          {featured.map((dataset) => (
            <li key={dataset.id}>
              <DatasetCard dataset={dataset} />
            </li>
          ))}
        </ul>
      </Container>

      <Container className="grid gap-4 pb-4 md:grid-cols-2">
        <section className="border-border bg-card rounded-xl border p-5 sm:p-6">
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            {t.home.publishTitle}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            {t.home.publishBody}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {[t.home.publishPoint1, t.home.publishPoint2, t.home.publishPoint3].map(
              (point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="text-primary mt-0.5 size-4 shrink-0" />
                  <span>{point}</span>
                </li>
              ),
            )}
          </ul>
          {session ? (
            <Button asChild className="mt-5">
              <Link href="/me/publish">{t.me.publish}</Link>
            </Button>
          ) : null}
        </section>

        <section className="border-border bg-card rounded-xl border p-5 sm:p-6">
          <div className="flex items-center gap-2">
            <YakhteMark className="size-7" />
            <p className="text-primary text-xs font-medium">{t.home.yakhteEyebrow}</p>
          </div>
          <h2 className="font-heading mt-3 text-xl font-semibold tracking-tight">
            {t.home.yakhteTitle}
          </h2>
          <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
            {t.home.yakhteBody}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {[t.home.yakhtePoint1, t.home.yakhtePoint2, t.home.yakhtePoint3].map(
              (point) => (
                <li key={point} className="flex items-start gap-2">
                  <Check className="text-primary mt-0.5 size-4 shrink-0" />
                  <span>{point}</span>
                </li>
              ),
            )}
          </ul>
          <Button asChild variant="outline" className="mt-5">
            <YakhteLink>{t.home.yakhteCta}</YakhteLink>
          </Button>
        </section>
      </Container>
    </>
  );
}

function StatCard({ value, label }: { value: number; label: string }) {
  return (
    <div className="border-border bg-card rounded-xl border px-3 py-2.5">
      <NumberStat value={value} label={label} />
    </div>
  );
}
