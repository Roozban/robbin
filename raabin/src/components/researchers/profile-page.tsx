"use client";

import Link from "next/link";
import { Mail } from "lucide-react";
import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";

import { RequireSession } from "@/components/auth/require-session";
import { DatasetCard } from "@/components/datasets/dataset-card";
import { SupportButton } from "@/components/funding/pledge-dialog";
import {
  ComposeDialog,
  DatasetActions,
  EditProfileDialog,
  MessagesDialog,
  PeopleDialog,
  sampleFollowers,
} from "@/components/researchers/profile-owner";
import { Avatar, SmearThumb } from "@/components/site/brand";
import { DemoNote } from "@/components/site/demo-note";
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
import { REVIEWED_COUNTS, reviewsSnapshot, summariesFrom } from "@/lib/annotation-reviews";
import { accountFor } from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";
import { smearVariant } from "@/lib/dataset-text";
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
import { yakhtePath } from "@/lib/site-paths";
import { datasetPath, ownerCollections, savedDatasets, useUserLibrary } from "@/lib/user-library";

export function ReviewTab({ ownerId }: { ownerId: string }) {
  const { t, lang } = useLanguage();
  const raw = useSyncExternalStore(subscribeReviews, reviewsSnapshot, () => "");
  const rows = useMemo(() => summariesFrom(raw, ownerId), [raw, ownerId]);
  return (
    <TabsContent value="reviews" className="pt-4">
      <p className="text-muted-foreground text-xs">{t.review.sample}</p>
      <p className="mt-2 text-sm">{t.review.notify}</p>
      {rows.length === 0 ? (
        <p className="text-muted-foreground mt-3 text-sm">{t.review.empty}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {rows.map((row) => (
            <li key={row.id} className="rounded-lg border px-3 py-2.5">
              <p className="text-sm font-medium">{row.title[lang]}</p>
              <p className="text-muted-foreground mt-1 text-xs">
                {row.status === "open" ? t.review.open : t.review.closed}
                {" · "}
                {t.review.agreement} {formatNumber(Math.round(row.agreement * 100), lang)}%
                {" · "}
                {formatNumber(row.reviewers, lang)}
              </p>
              <a href={yakhtePath(`/review/?id=${encodeURIComponent(row.id)}`)} className="text-primary mt-1 inline-block text-xs font-medium hover:underline">
                {t.review.openInYakhte}
              </a>
            </li>
          ))}
        </ul>
      )}
    </TabsContent>
  );
}

function subscribeReviews(onChange: () => void): () => void {
  window.addEventListener("storage", onChange);
  return () => window.removeEventListener("storage", onChange);
}

export function ResearcherProfilePage({ id }: { id: string }) {
  const person = getResearcher(id);
  const { t, lang } = useLanguage();
  const social = useSocialPreview();
  const session = useDemoSession();
  const bundle = useUserLibrary();
  const [peopleOpen, setPeopleOpen] = useState(false);
  const [peopleTab, setPeopleTab] = useState<"followers" | "following">("followers");
  const [inboxOpen, setInboxOpen] = useState(false);
  const [composeOpen, setComposeOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  if (!person) return null;

  const profile = buildProfile(person);
  const account = accountFor(session);
  const owner = account?.researcherId === person.id && bundle != null;
  const library = owner && bundle ? bundle.library : null;
  const collections = library ? ownerCollections(person.id, library) : null;
  const datasets = collections?.published ?? profile.datasets;
  const saved = library && bundle ? savedDatasets(library, person.id) : [];
  const followingPeople = (library?.followedIds ?? []).flatMap((followedId) => {
    const researcher = getResearcher(followedId);
    return researcher ? [researcher] : [];
  });
  const edits = library?.profile ?? null;
  const name = person.name[lang];
  const titleText = edits?.title[lang] || person.title[lang];
  const affiliationText = edits?.affiliation[lang] || person.affiliation[lang];
  const locationText = edits?.location[lang] || person.location[lang];
  const bioText = edits?.bio[lang] || person.bio[lang];
  const endorsedNow = person.expertise.filter((skill) =>
    social.isSkillEndorsed(person.id, skill.area.en),
  );
  const supportProject = profile.projects.find((item) => item.leadId === person.id) ?? profile.projects[0];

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
              {owner ? null : <FollowButton person={person} size="sm" />}
              {owner ? null : <EndorseButton person={person} size="sm" />}
              {owner ? null : supportProject ? (
                <Button asChild size="sm" variant="outline">
                  <Link href={`/funding/${supportProject.id}`}>{t.funding.supportResearcher}</Link>
                </Button>
              ) : (
                <SupportButton
                  title={`${t.funding.supportResearcher}: ${name}`}
                  label={t.funding.supportResearcher}
                />
              )}
              {owner && bundle ? (
                <>
                  <Button asChild size="sm">
                    <Link href="/me/publish">{t.me.publish}</Link>
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setEditOpen(true)}>
                    {t.me.edit}
                  </Button>
                  <Button type="button" size="sm" variant="outline" onClick={() => setInboxOpen(true)}>
                    <Mail />
                    {t.social.inbox}
                  </Button>
                </>
              ) : (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  aria-label={t.social.messagePerson(name)}
                  onClick={() => setComposeOpen(true)}
                >
                  <Mail />
                  {t.social.message}
                </Button>
              )}
            </div>
          </div>

          <h1 className="font-heading mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            {name}
          </h1>
          <p className="mt-1 text-sm">{titleText}</p>
          <p className="text-muted-foreground mt-1 text-sm">
            {affiliationText}
            <span aria-hidden="true">{" · "}</span>
            {locationText}
          </p>
          <p className="text-muted-foreground mt-1 text-xs">
            {t.researcher.joined(formatDate(person.joinedAt, lang))}
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {person.links.map((link) => (
              <li key={link.label}>
                <button
                  type="button"
                  aria-disabled="true"
                  className="text-muted-foreground cursor-not-allowed text-xs font-medium"
                  onClick={() => toast.info(t.common.demoNote)}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-muted-foreground mt-3 max-w-2xl text-xs leading-relaxed">
            <DemoNote className="inline" />
          </p>
        </div>
      </article>

      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div className="border-border bg-card rounded-xl border px-3 py-2.5">
          <NumberStat value={datasets.length} label={t.researcher.datasetsPublished} />
        </div>
        <div className="border-border bg-card rounded-xl border px-3 py-2.5" title={t.researcher.citationsOfDatasets}>
          <NumberStat value={profile.citationCount} label={t.researcher.statCitations} />
        </div>
        <div className="border-border bg-card rounded-xl border px-3 py-2.5" title={t.home.statsNote}>
          <NumberStat value={person.stats.views} label={t.researcher.views} />
        </div>
        <div className="border-border bg-card rounded-xl border px-3 py-2.5" title={t.home.statsNote}>
          {owner ? (
            <button
              type="button"
              className="w-full text-start"
              aria-label={t.researcher.openFollowers}
              onClick={() => {
                setPeopleTab("followers");
                setPeopleOpen(true);
              }}
            >
              <NumberStat value={person.stats.followers} label={t.researcher.statFollowers} />
            </button>
          ) : (
            <Stat
              value={formatNumber(person.stats.followers + (social.isFollowing(person.id) ? 1 : 0), lang)}
              label={t.researcher.statFollowers}
            />
          )}
          {owner && library ? (
            <button
              type="button"
              className="text-primary mt-1 text-xs font-medium"
              aria-label={t.researcher.openFollowing}
              onClick={() => {
                setPeopleTab("following");
                setPeopleOpen(true);
              }}
            >
              {t.researcher.followingList}
              {" · "}
              {formatNumber(library.followedIds.length, lang)}
            </button>
          ) : null}
        </div>
      </div>
      <p className="text-muted-foreground mt-2 text-xs">
        {t.review.reviewed(formatNumber(REVIEWED_COUNTS[person.id] ?? 0, lang))}
        {" · "}
        <DemoNote className="inline" />
      </p>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="border-border bg-card min-w-0 rounded-xl border p-3 sm:p-4">
          <Tabs defaultValue="datasets">
            <TabsList className="h-auto min-h-8 w-full flex-wrap justify-start">
              <TabsTrigger value="datasets" className="flex-none px-3">
                {t.researcher.tabDatasets}
                <span className="text-muted-foreground tabular-nums">
                  {formatNumber(datasets.length, lang)}
                </span>
              </TabsTrigger>
              {owner ? (
                <TabsTrigger value="drafts" className="flex-none px-3">
                  {t.me.tabDrafts}
                </TabsTrigger>
              ) : null}
              {owner ? (
                <TabsTrigger value="saved" className="flex-none px-3">
                  {t.me.tabSaved}
                </TabsTrigger>
              ) : null}
              {owner ? (
                <TabsTrigger value="reviews" className="flex-none px-3">
                  {t.review.tab}
                </TabsTrigger>
              ) : null}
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
              {owner ? <p className="text-muted-foreground mb-3 text-xs">{t.me.actionNote}</p> : null}
              {datasets.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t.researcher.datasetsEmpty}</p>
              ) : (
                <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
                  {datasets.map((dataset) => (
                    <li key={dataset.id} className="min-w-0">
                      <DatasetCard dataset={dataset} />
                      {owner && bundle ? (
                        <DatasetActions
                          id={dataset.id}
                          fixture={!dataset.id.startsWith("ud-")}
                          status="published"
                          username={bundle.username}
                        />
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </TabsContent>

            {owner && bundle && collections ? (
              <TabsContent value="drafts" className="pt-4">
                {collections.drafts.length === 0 ? (
                  <p className="text-muted-foreground text-sm">{t.researcher.datasetsEmpty}</p>
                ) : (
                  <ul className="space-y-2">
                    {collections.drafts.map((item) => (
                      <li key={item.id} className="rounded-lg border px-3 py-2.5">
                        <p className="text-sm font-medium">{item.title[lang] || t.publish.reviewNothing}</p>
                        <DatasetActions
                          id={item.id}
                          fixture={item.fixture}
                          status="draft"
                          username={bundle.username}
                        />
                      </li>
                    ))}
                  </ul>
                )}
              </TabsContent>
            ) : null}

            {owner ? (
              <TabsContent value="saved" className="pt-4">
                {saved.length === 0 ? (
                  <p className="text-muted-foreground text-sm">{t.me.savedEmpty}</p>
                ) : (
                  <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 xl:grid-cols-2">
                    {saved.map((dataset) => (
                      <li key={dataset.id} className="min-w-0">
                        <DatasetCard dataset={dataset} />
                      </li>
                    ))}
                  </ul>
                )}
              </TabsContent>
            ) : null}

            {owner ? <ReviewTab ownerId={person.id} /> : null}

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
                          href={datasetPath(item.dataset.id)}
                          className="hover:border-primary/50 mt-2 flex min-w-0 items-center gap-3 rounded-lg border p-2"
                        >
                          <SmearThumb
                            plateId={item.dataset.id}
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
            <p className="mt-2 text-sm leading-relaxed">{bioText}</p>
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
    {owner && bundle && library ? (
      <>
        <PeopleDialog
          open={peopleOpen}
          tab={peopleTab}
          onTabChange={setPeopleTab}
          onOpenChange={setPeopleOpen}
          followers={sampleFollowers(person.id)}
          following={followingPeople}
        />
        <MessagesDialog
          open={inboxOpen}
          onOpenChange={setInboxOpen}
          threads={library.threads}
          selfId={person.id}
          username={bundle.username}
        />
        <EditProfileDialog
          open={editOpen}
          onOpenChange={setEditOpen}
          username={bundle.username}
          initial={
            edits ?? {
              title: person.title,
              affiliation: person.affiliation,
              location: person.location,
              bio: person.bio,
            }
          }
        />
      </>
    ) : null}
    {account && !owner ? (
      <ComposeDialog
        open={composeOpen}
        onOpenChange={setComposeOpen}
        person={person}
        username={account.username}
        fromId={account.researcherId}
      />
    ) : null}
    </RequireSession>
  );
}
