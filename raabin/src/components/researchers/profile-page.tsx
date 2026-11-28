"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { toast } from "sonner";

import { RequireSession } from "@/components/auth/require-session";
import { DatasetCard } from "@/components/datasets/dataset-card";
import { SupportButton } from "@/components/funding/pledge-dialog";
import { Avatar, SmearThumb } from "@/components/site/brand";
import {
  Breadcrumbs,
  Container,
  Notice,
  NumberStat,
  Stat,
} from "@/components/site/page-parts";
import { EndorseButton, FollowButton } from "@/components/social/actions";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getResearcher } from "@/data/researchers";
import {
  formatDate,
  formatNumber,
  formatPlain,
  localiseDigits,
  relativeTime,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { buildProfile } from "@/lib/researcher-profile";
import { useSocialPreview } from "@/lib/social-preview";
import { smearVariant } from "@/lib/dataset-text";

export function ResearcherProfilePage({ id }: { id: string }) {
  const person = getResearcher(id);
  const { t, lang } = useLanguage();
  const social = useSocialPreview();

  if (!person) return null;

  const profile = buildProfile(person);
  const name = person.name[lang];
  const endorsedNow = person.expertise.filter((skill) =>
    social.isSkillEndorsed(person.id, skill.area.en),
  );

  return (
    <RequireSession>
    <Container className="py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { href: "/", label: t.nav.home },
          { href: "/researchers", label: t.researcher.breadcrumb },
          { label: name },
        ]}
      />

      <article className="border-border bg-card mt-4 overflow-hidden rounded-xl border">
        <div
          className="h-32 sm:h-40"
          aria-hidden="true"
          style={{
            background: `radial-gradient(circle at 18% 30%, color-mix(in oklch, ${person.tint}, white 30%) 0 18%, transparent 19%),
              radial-gradient(circle at 78% 40%, ${person.tint} 0 22%, transparent 23%),
              linear-gradient(115deg, ${person.tint}, oklch(0.45 0.12 280))`,
          }}
        />
        <div className="px-4 pb-5 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <Avatar
              initials={person.initials}
              tint={person.tint}
              className="ring-card -mt-10 size-20 text-lg ring-4 sm:size-24 sm:text-xl"
            />
            <div className="mb-1 flex flex-wrap gap-2">
              <FollowButton person={person} size="sm" />
              <EndorseButton person={person} size="sm" />
              {profile.projects[0] ? (
                <Button asChild size="sm" variant="outline">
                  <Link
                    href={`/funding/${(profile.projects.find((item) => item.leadId === person.id) ?? profile.projects[0]).id}`}
                  >
                    {t.funding.supportResearcher}
                  </Link>
                </Button>
              ) : (
                <SupportButton
                  title={`${t.funding.supportResearcher}: ${name}`}
                  label={t.funding.supportResearcher}
                />
              )}
              <Button
                type="button"
                size="sm"
                variant="outline"
                aria-label={t.social.messagePerson(name)}
                onClick={() => toast.info(t.social.messagePreview)}
              >
                <Mail />
                {t.social.message}
              </Button>
            </div>
          </div>

          <h1 className="font-heading mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            {name}
          </h1>
          <p className="mt-1 text-sm">{person.title[lang]}</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {person.affiliation[lang]}
            <span aria-hidden="true">{" · "}</span>
            {person.location[lang]}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {t.researcher.joined(formatDate(person.joinedAt, lang))}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {person.links.map((link) => (
              <li key={link.label}>
                <button
                  type="button"
                  className="text-primary text-xs font-medium hover:underline"
                  onClick={() => toast.info(t.researcher.linkPreview)}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-3 max-w-2xl text-xs leading-relaxed">
            {t.social.preview}
          </p>
        </div>
      </article>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="border-border bg-card rounded-xl border px-3 py-2.5">
          <NumberStat value={profile.datasets.length} label={t.researcher.datasetsPublished} />
        </div>
        <div className="border-border bg-card rounded-xl border px-3 py-2.5" title={t.researcher.citationsOfDatasets}>
          <NumberStat value={profile.citationCount} label={t.researcher.statCitations} />
        </div>
        <div className="border-border bg-card rounded-xl border px-3 py-2.5" title={t.home.statsNote}>
          <NumberStat value={person.stats.views} label={t.researcher.views} />
        </div>
        <div className="border-border bg-card rounded-xl border px-3 py-2.5" title={t.home.statsNote}>
          <Stat
            value={formatNumber(person.stats.followers + (social.isFollowing(person.id) ? 1 : 0), lang)}
            label={t.researcher.statFollowers}
          />
        </div>
      </div>
      <p className="text-muted-foreground mt-2 text-xs">{t.home.statsNote}</p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="border-border bg-card min-w-0 rounded-xl border p-3 sm:p-4">
          <Tabs defaultValue="datasets">
            <TabsList className="h-auto min-h-8 w-full flex-wrap justify-start">
              <TabsTrigger value="datasets" className="flex-none px-3">
                {t.researcher.tabDatasets}
                <span className="text-muted-foreground tabular-nums">
                  {formatNumber(profile.datasets.length, lang)}
                </span>
              </TabsTrigger>
              <TabsTrigger value="publications" className="flex-none px-3">
                {t.researcher.tabPublications}
              </TabsTrigger>
              <TabsTrigger value="activity" className="flex-none px-3">
                {t.researcher.tabActivity}
              </TabsTrigger>
              <TabsTrigger value="annotations" className="flex-none px-3">
                {t.researcher.tabAnnotations}
              </TabsTrigger>
            </TabsList>

            <TabsContent value="datasets" className="pt-4">
              {profile.datasets.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t.researcher.datasetsEmpty}</p>
              ) : (
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
                  {profile.datasets.map((dataset) => (
                    <li key={dataset.id} className="min-w-0">
                      <DatasetCard dataset={dataset} />
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>

            <TabsContent value="publications" className="pt-4">
              <Notice title={t.researcher.tabPublications} body={t.researcher.publicationsNote} />
              {profile.publications.length === 0 ? (
                <p className="text-muted-foreground mt-3 text-sm">{t.researcher.datasetsEmpty}</p>
              ) : (
                <ol className="mt-3 space-y-2">
                  {profile.publications.map(({ citation, dataset }) => (
                    <li key={citation.id} className="rounded-lg border px-3 py-2.5">
                      <p className="text-sm font-medium">{citation.title}</p>
                      <p className="text-muted-foreground mt-1 text-xs">{citation.authors}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {citation.journal}
                        {" · "}
                        {formatPlain(String(citation.year), lang)}
                        {" · "}
                        {citation.country[lang]}
                      </p>
                      <Link
                        href={`/datasets/${dataset.id}`}
                        className="text-primary mt-1 inline-block text-xs font-medium hover:underline"
                      >
                        {dataset.title[lang]}
                      </Link>
                    </li>
                  ))}
                </ol>
              )}
            </TabsContent>

            <TabsContent value="activity" className="space-y-3 pt-4">
              {endorsedNow.map((skill) => (
                <Notice
                  key={skill.area.en}
                  title={t.social.endorsed}
                  body={t.researcher.youEndorsed(skill.area[lang])}
                />
              ))}
              {profile.activity.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t.researcher.datasetsEmpty}</p>
              ) : (
                <ol className="space-y-3">
                  {profile.activity.map((item) => (
                    <li key={item.id} className="rounded-lg border p-3">
                      <p className="text-sm">
                        {item.kind === "published"
                          ? t.home.activityPublished
                          : item.kind === "updated"
                            ? t.home.activityUpdated
                            : t.researcher.activityAnnotated}
                        <span className="text-muted-foreground">
                          {" · "}
                          <time dateTime={item.at}>{relativeTime(item.at, lang, t)}</time>
                        </span>
                      </p>
                      {item.dataset ? (
                        <Link
                          href={`/datasets/${item.dataset.id}`}
                          className="hover:border-primary/50 mt-2 flex min-w-0 items-center gap-3 rounded-lg border p-2"
                        >
                          <SmearThumb
                            tint={item.dataset.tint}
                            variant={smearVariant(item.dataset.id)}
                            className="size-12 shrink-0 rounded-md"
                          />
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-medium">
                              {item.dataset.title[lang]}
                            </span>
                            <span className="text-muted-foreground line-clamp-2 text-xs">
                              {item.dataset.summary[lang]}
                            </span>
                          </span>
                        </Link>
                      ) : item.label ? (
                        <p className="mt-2 text-sm font-medium">{item.label[lang]}</p>
                      ) : null}
                    </li>
                  ))}
                </ol>
              )}
            </TabsContent>

            <TabsContent value="annotations" className="pt-4">
              {person.annotationProjects.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t.researcher.annotationsEmpty}</p>
              ) : (
                <ul className="space-y-2">
                  {person.annotationProjects.map((project) => (
                    <li key={project.id} className="rounded-lg border px-3 py-2.5">
                      <p className="text-sm font-medium">{project.name[lang]}</p>
                      <p className="text-muted-foreground mt-1 text-xs">
                        {localiseDigits(t.researcher.annotatedImages(project.images), lang)}
                        {" · "}
                        {localiseDigits(t.researcher.labels(project.labels), lang)}
                        {" · "}
                        {relativeTime(project.updatedAt, lang, t)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>
          </Tabs>
        </div>

        <aside className="min-w-0 space-y-4">
          <section className="border-border bg-card rounded-xl border p-3">
            <h2 className="text-sm font-semibold">{t.researcher.about}</h2>
            <p className="mt-2 text-sm leading-relaxed">{person.bio[lang]}</p>
          </section>

          <section className="border-border bg-card rounded-xl border p-3">
            <h2 className="text-sm font-semibold">{t.researcher.expertise}</h2>
            <ul className="mt-2">
              {person.expertise.map((skill) => {
                const on = social.isSkillEndorsed(person.id, skill.area.en);
                const count = skill.endorsements + (on ? 1 : 0);
                return (
                  <li
                    key={skill.area.en}
                    className="flex items-center gap-2 border-b py-2 last:border-b-0"
                  >
                    <span className="min-w-0 flex-1 text-sm">{skill.area[lang]}</span>
                    <span className="text-muted-foreground text-xs tabular-nums">
                      {formatNumber(count, lang)}
                    </span>
                    <Button
                      type="button"
                      size="xs"
                      variant={on ? "secondary" : "outline"}
                      aria-pressed={on}
                      aria-label={
                        on
                          ? t.social.endorsedArea(skill.area[lang])
                          : t.social.endorseArea(skill.area[lang])
                      }
                      onClick={() => {
                        const endorsed = on;
                        social.toggleSkillEndorse(person.id, skill.area.en);
                        if (!endorsed) toast.info(t.researcher.youEndorsed(skill.area[lang]));
                      }}
                    >
                      {on ? t.social.endorsed : t.social.endorse}
                    </Button>
                  </li>
                );
              })}
            </ul>
          </section>

          <section className="border-border bg-card rounded-xl border p-3">
            <h2 className="text-sm font-semibold">{t.researcher.collaborators}</h2>
            {profile.collaborators.length === 0 ? (
              <p className="text-muted-foreground mt-2 text-xs">{t.researcher.collaboratorsEmpty}</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {profile.collaborators.map((collaborator) => (
                  <li key={collaborator.id} className="flex items-center gap-2">
                    <Link
                      href={`/researchers/${collaborator.id}`}
                      aria-label={collaborator.name[lang]}
                      className="shrink-0 rounded-full"
                    >
                      <Avatar
                        initials={collaborator.initials}
                        tint={collaborator.tint}
                        className="size-8"
                      />
                    </Link>
                    <Link href={`/researchers/${collaborator.id}`} className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium hover:underline">
                        {collaborator.name[lang]}
                      </span>
                      <span className="text-muted-foreground block truncate text-[11px]">
                        {collaborator.affiliation[lang]}
                      </span>
                    </Link>
                    <FollowButton person={collaborator} />
                  </li>
                ))}
              </ul>
            )}
          </section>

          {profile.projects.length > 0 ? (
            <section className="border-border bg-card rounded-xl border p-3">
              <h2 className="text-sm font-semibold">{t.researcher.projectsTitle}</h2>
              <ul className="mt-2 space-y-2">
                {profile.projects.map((project) => (
                  <li key={project.id}>
                    <Link
                      href={`/funding/${project.id}`}
                      className="hover:border-primary/50 block rounded-lg border p-2 text-sm font-medium"
                    >
                      {project.title[lang]}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </aside>
      </div>
    </Container>
    </RequireSession>
  );
}
