"use client";

import Link from "next/link";
import { ChevronDown, ChevronRight, Download, Quote } from "lucide-react";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { toast } from "sonner";

import { RequireSession } from "@/components/auth/require-session";
import { DemoNote } from "@/components/site/demo-note";
import { SupportButton } from "@/components/funding/pledge-dialog";
import { SmearThumb, Avatar } from "@/components/site/brand";
import {
  Breadcrumbs,
  Container,
  Notice,
  NumberStat,
  Stat,
} from "@/components/site/page-parts";
import { EndorseButton, FollowButton, SaveButton } from "@/components/social/actions";
import { badgeFor } from "@/lib/annotation-reviews";
import { addComment, useComments } from "@/lib/comments";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { citationsFor } from "@/data/citations";
import { relatedDatasets } from "@/data/datasets";
import { resolveDataset } from "@/lib/user-library";
import { projectsForDataset } from "@/data/projects";
import {
  licenceDescription,
  licenceLabel,
  modalityLabel,
  sampleTypeLabel,
} from "@/data/taxonomy";
import type { FileNode } from "@/data/types";
import { authorsOf, citationText, smearVariant } from "@/lib/dataset-text";
import {
  formatCompact,
  formatDate,
  formatNumber,
  formatPlain,
  formatSize,
  localiseDigits,
  relativeTime,
} from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * There are no discussion posts in the fixtures. The count stays at zero
 * rather than inventing a number the preview could be mistaken for.
 */
function bibtex(dataset: { id: string; title: { en: string }; doi: string }) {
  return `@misc{${dataset.id},\n  title = {${dataset.title.en}},\n  doi = {${dataset.doi}}\n}`;
}

function apa(dataset: { title: { en: string; fa: string }; doi: string }, lang: "en" | "fa") {
  return `${dataset.title[lang]}. ${dataset.doi}.`;
}

function copyText(value: string, message: string) {
  void navigator.clipboard?.writeText(value);
  toast.info(message);
}

export function DatasetPage({ id }: { id: string }) {
  const dataset = resolveDataset(id);
  const { t, lang } = useLanguage();
  const comments = useComments(id);

  if (!dataset) {
    return (
      <RequireSession>
        <Container className="py-16">
          <p>{t.me.missing}</p>
        </Container>
      </RequireSession>
    );
  }

  const authors = authorsOf(dataset);
  const title = dataset.title[lang];
  const verified = dataset.reference?.verified === true;
  const rows = citationsFor(dataset.id);
  const related = relatedDatasets(dataset);
  const citation = citationText(dataset, lang);
  const fundingProject = projectsForDataset(dataset.id)[0];

  async function copyCitation() {
    try {
      await navigator.clipboard.writeText(citation);
      toast.success(t.dataset.copied);
    } catch {
      toast.message(t.dataset.copyCitation);
    }
  }

  return (
    <RequireSession>
    <Container className="py-6 sm:py-8">
      <Breadcrumbs
        items={[
          { href: "/", label: t.nav.home },
          { href: "/datasets", label: t.nav.datasets },
          { label: title },
        ]}
      />

      <div className="mt-4 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap gap-1.5">
            <Badge variant="secondary">{licenceLabel(dataset.licence)[lang]}</Badge>
            {badgeFor(dataset.id) ? (
              <Badge variant="outline">
                {t.review.badge(
                  badgeFor(dataset.id)!.experts,
                  `${formatNumber(Math.round(badgeFor(dataset.id)!.agreement * 100), lang)}%`,
                )}
              </Badge>
            ) : null}
            {dataset.sampleTypes.map((sample) => (
              <Badge key={sample} variant="outline">
                {sampleTypeLabel(sample)[lang]}
              </Badge>
            ))}
          </div>
          <h1 className="font-heading mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
            {dataset.summary[lang]}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            className="bg-card"
            onClick={() => toast.info(t.dataset.downloadPreview)}
          >
            <Download />
            {t.dataset.download}
          </Button>
          <Button type="button" variant="outline" className="bg-card" onClick={copyCitation}>
            <Quote />
            {t.dataset.cite}
          </Button>
          <Button type="button" variant="outline" className="bg-card" onClick={() => copyText(bibtex(dataset), t.dataset.copied)}>
            {t.dataset.copyBibtex}
          </Button>
          <Button type="button" variant="outline" className="bg-card" onClick={() => copyText(apa(dataset, lang), t.dataset.copied)}>
            {t.dataset.copyApa}
          </Button>
          <SaveButton dataset={dataset} labeled />
          {fundingProject ? (
            <Button asChild variant="outline" className="bg-card">
              <Link href={`/funding/${fundingProject.id}`}>{t.funding.supportDataset}</Link>
            </Button>
          ) : (
            <SupportButton
              title={`${t.funding.supportDataset}: ${title}`}
              label={t.funding.supportDataset}
              size="default"
            />
          )}
        </div>
      </div>

      <DemoNote className="mt-3 max-w-2xl" />

      <ul className="mt-4 grid gap-2">
        {authors.map((person) => (
          <li
            key={person.id}
            className="border-border bg-card flex flex-wrap items-center gap-2 rounded-xl border px-2 py-1.5"
          >
            <Link
              href={`/researchers/${person.id}`}
              className="flex min-w-0 flex-1 items-center gap-2.5 rounded-lg"
            >
              <Avatar initials={person.initials} tint={person.tint} className="size-9" />
              <span className="min-w-0">
                <span className="block truncate text-sm font-medium">
                  {person.name[lang]}
                </span>
                <span className="text-muted-foreground block truncate text-xs">
                  {person.title[lang]}
                </span>
                <span className="text-muted-foreground block truncate text-[11px]">
                  {person.affiliation[lang]}
                </span>
              </span>
            </Link>
            <div className="flex flex-wrap gap-1">
              <FollowButton person={person} />
              <EndorseButton person={person} />
            </div>
          </li>
        ))}
      </ul>

      <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
        <StatCell>
          <NumberStat value={dataset.views} label={t.dataset.statViews} />
        </StatCell>
        <StatCell>
          <NumberStat value={dataset.downloads} label={t.dataset.statDownloads} />
        </StatCell>
        <StatCell>
          <NumberStat value={dataset.uniqueUsers} label={t.dataset.statUniqueUsers} />
        </StatCell>
        <StatCell>
          <NumberStat value={dataset.countries} label={t.dataset.statCountries} />
        </StatCell>
        <StatCell>
          <NumberStat value={dataset.citationCount} label={t.dataset.statCitations} />
        </StatCell>
        <StatCell>
          <Stat
            value={relativeTime(dataset.updatedAt, lang, t)}
            label={t.dataset.statUpdated}
          />
        </StatCell>
      </div>

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="border-border bg-card min-w-0 rounded-xl border p-3 sm:p-4">
          <Tabs defaultValue="overview">
            <TabsList className="h-auto min-h-8 w-full flex-wrap justify-start">
              <TabsTrigger value="overview" className="flex-none px-3">
                {t.dataset.tabOverview}
              </TabsTrigger>
              <TabsTrigger value="files" className="flex-none px-3">
                {t.dataset.tabFiles}
                <span className="text-muted-foreground tabular-nums">
                  {formatCompact(dataset.fileCount, lang)}
                </span>
              </TabsTrigger>
              <TabsTrigger value="citations" className="flex-none px-3">
                {t.dataset.tabCitations}
                <span className="text-muted-foreground tabular-nums">
                  {formatCompact(dataset.citationCount, lang)}
                </span>
              </TabsTrigger>
              <TabsTrigger value="discussion" className="flex-none px-3">
                {t.dataset.tabDiscussion}
                <span className="text-muted-foreground tabular-nums">
                  {formatNumber(comments.length, lang)}
                </span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="overview" className="space-y-8 pt-5">
              <section>
                <h2 className="text-sm font-semibold">{t.dataset.samplePlates}</h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  {t.dataset.samplePlatesBody}
                </p>
                <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[0, 1, 2, 3].map((index) => (
                    <li key={index}>
                      <figure className="border-border overflow-hidden rounded-lg border">
                        <SmearThumb
                          plateId={dataset.id}
                          tint={dataset.tint}
                          variant={smearVariant(dataset.id) + index}
                          className="aspect-video w-full"
                        />
                        <figcaption className="text-muted-foreground px-2 py-1.5 text-[11px]">
                          {localiseDigits(t.dataset.plate(index + 1), lang)}
                        </figcaption>
                      </figure>
                    </li>
                  ))}
                </ul>
                <p className="text-muted-foreground mt-2 text-[11px]">{t.datasets.plateCredit}</p>
              </section>

              <section>
                <h2 className="text-sm font-semibold">{t.dataset.about}</h2>
                <div className="mt-2 space-y-3">
                  {dataset.description.map((paragraph) => (
                    <p key={paragraph.en} className="text-sm leading-relaxed">
                      {paragraph[lang]}
                    </p>
                  ))}
                </div>
              </section>

              <section>
                <h2 className="text-sm font-semibold">{t.dataset.howToCite}</h2>
                <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
                  {verified ? t.dataset.howToCiteBody : t.dataset.referenceSample}
                </p>
                <blockquote className="border-border bg-muted/40 mt-3 rounded-lg border p-3 text-sm leading-relaxed">
                  {citation}
                </blockquote>
                {verified && dataset.reference?.url ? (
                  <a
                    href={dataset.reference.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary mt-2 inline-block text-xs font-medium hover:underline"
                  >
                    {dataset.doi}
                  </a>
                ) : null}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={copyCitation}
                >
                  {t.dataset.copyCitation}
                </Button>
              </section>

              <section>
                <h2 className="text-sm font-semibold">{t.dataset.structure}</h2>
                <p className="text-muted-foreground mt-1 text-xs">
                  {t.dataset.structureBody}
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  {dataset.structureNote[lang]}
                </p>
              </section>
            </TabsContent>

            <TabsContent value="files" className="pt-5">
              <p className="text-muted-foreground text-xs">{t.dataset.filesBody}</p>
              <Notice
                className="mt-3"
                title={t.dataset.download}
                body={t.dataset.downloadPreview}
              />
              <FileTree nodes={dataset.files} />
            </TabsContent>

            <TabsContent value="citations" className="pt-5">
              <p className="text-sm">
                {localiseDigits(t.dataset.citationsBody(dataset.citationCount), lang)}
              </p>
              <p className="text-muted-foreground mt-1 text-xs">
                {localiseDigits(
                  t.dataset.citationsShown(rows.length, dataset.citationCount),
                  lang,
                )}
              </p>
              <Notice
                className="mt-3"
                title={t.dataset.tabCitations}
                body={
                  verified
                    ? t.dataset.citationsVerifiedCount
                    : t.dataset.citationsSample
                }
              />
              <ol className="mt-3 space-y-2">
                {rows.map((row) => (
                  <li key={row.id} className="rounded-lg border px-3 py-2.5">
                    <p className="text-sm font-medium">{row.title}</p>
                    <p className="text-muted-foreground mt-1 text-xs">{row.authors}</p>
                    <p className="text-muted-foreground mt-1 text-xs">
                      {row.journal}
                      {" · "}
                      {formatPlain(String(row.year), lang)}
                      {" · "}
                      {row.country[lang]}
                    </p>
                  </li>
                ))}
              </ol>
            </TabsContent>

            <TabsContent value="discussion" className="pt-5">
              <DemoNote className="mb-3" />
              {comments.length === 0 ? (
                <p className="text-muted-foreground text-sm">{t.dataset.discussionEmpty}</p>
              ) : (
                <ul className="space-y-2">
                  {comments.map((comment) => (
                    <li key={comment.id} className="rounded-lg border px-3 py-2 text-sm">{comment.text}</li>
                  ))}
                </ul>
              )}
              <form
                className="mt-3 grid gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const field = new FormData(event.currentTarget).get("comment");
                  const text = typeof field === "string" ? field.trim() : "";
                  if (!text) return;
                  addComment(dataset.id, text);
                  event.currentTarget.reset();
                }}
              >
                <Textarea name="comment" placeholder={t.dataset.commentPlaceholder} aria-label={t.dataset.commentPlaceholder} />
                <Button type="submit" className="w-fit">{t.dataset.commentSend}</Button>
              </form>
            </TabsContent>
          </Tabs>
        </div>

        <aside className="space-y-4">
          <section className="border-border bg-card rounded-xl border px-3 py-1">
            <h2 className="pt-2 text-sm font-semibold">{t.dataset.metadata}</h2>
            <dl className="mt-1">
              <Meta label={t.dataset.metaDoi}>
                {verified && dataset.reference?.url ? (
                  <a
                    href={dataset.reference.url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-primary break-all hover:underline"
                  >
                    {dataset.doi}
                  </a>
                ) : (
                  <span className="break-all">{dataset.doi}</span>
                )}
              </Meta>
              <Meta label={t.dataset.metaLicence}>
                <span>{licenceLabel(dataset.licence)[lang]}</span>
                <span className="text-muted-foreground mt-0.5 block font-normal">
                  {licenceDescription(dataset.licence)[lang]}
                </span>
              </Meta>
              <Meta label={t.dataset.metaPublished}>
                {formatDate(dataset.publishedAt, lang)}
              </Meta>
              <Meta label={t.dataset.metaUpdated}>
                {formatDate(dataset.updatedAt, lang)}
                <span className="text-muted-foreground mt-0.5 block font-normal">
                  {relativeTime(dataset.updatedAt, lang, t)}
                </span>
              </Meta>
              <Meta label={t.dataset.metaSize}>{formatSize(dataset.sizeGb, lang)}</Meta>
              <Meta label={t.dataset.metaFormat}>{dataset.formats.join(" · ")}</Meta>
              <Meta label={t.dataset.metaVersion}>
                {dataset.version}
              </Meta>
              <Meta label={t.dataset.metaSampleType}>
                {dataset.sampleTypes
                  .map((sample) => sampleTypeLabel(sample)[lang])
                  .join(lang === "fa" ? "، " : ", ")}
              </Meta>
              <Meta label={t.dataset.metaModality}>
                {dataset.modalities
                  .map((modality) => modalityLabel(modality)[lang])
                  .join(lang === "fa" ? "، " : ", ")}
              </Meta>
              <Meta label={t.dataset.metaImages}>
                {formatNumber(dataset.imageCount, lang)}
              </Meta>
            </dl>
          </section>

          {related.length > 0 ? (
            <section className="border-border bg-card rounded-xl border p-3">
              <h2 className="text-sm font-semibold">{t.dataset.relatedTitle}</h2>
              <ul className="mt-2 space-y-2">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      href={`/datasets/${item.id}`}
                      className="hover:border-primary/50 flex items-center gap-2 rounded-lg border p-1.5 transition"
                    >
                      <SmearThumb
                        plateId={item.id}
                        tint={item.tint}
                        variant={smearVariant(item.id)}
                        className="size-12 shrink-0 rounded-md"
                      />
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-xs font-medium">
                          {item.title[lang]}
                        </span>
                        <span className="text-muted-foreground text-[11px]">
                          {formatCompact(item.downloads, lang)} {t.datasets.downloads}
                        </span>
                      </span>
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

function StatCell({ children }: { children: ReactNode }) {
  return (
    <div className="border-border bg-card rounded-xl border px-3 py-2.5">{children}</div>
  );
}

function Meta({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="border-b py-2.5 last:border-b-0">
      <dt className="text-muted-foreground text-[11px]">{label}</dt>
      <dd className="mt-0.5 text-sm font-medium">{children}</dd>
    </div>
  );
}

function FileTree({ nodes }: { nodes: FileNode[] }) {
  return (
    <ul className="mt-3 divide-y rounded-lg border">
      {nodes.map((node) => (
        <FileBranch key={node.name} node={node} depth={0} />
      ))}
    </ul>
  );
}

function FileBranch({ node, depth }: { node: FileNode; depth: number }) {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(depth < 1);
  const folder = Boolean(node.children && node.children.length > 0);

  return (
    <li>
      <div
        className="flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-2 text-xs"
        style={{ paddingInlineStart: `${0.75 + depth * 1}rem` }}
      >
        {folder ? (
          <button
            type="button"
            className="flex min-w-0 flex-1 items-center gap-1.5 text-start font-medium"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? (
              <ChevronDown className="text-muted-foreground size-3.5 shrink-0" />
            ) : (
              <ChevronRight
                data-flip-rtl
                className="text-muted-foreground size-3.5 shrink-0"
              />
            )}
            <span className="truncate">{node.name}</span>
          </button>
        ) : (
          <span className={cn("min-w-0 flex-1 truncate font-medium", depth > 0 && "ps-5")}>
            {node.name}
          </span>
        )}
        <span className="text-muted-foreground ms-auto tabular-nums">
          {formatSize(node.size, lang)}
        </span>
        <span className="text-muted-foreground w-12">{node.format}</span>
        {node.items != null ? (
          <span className="text-muted-foreground w-16 text-end tabular-nums">
            <span className="sr-only">{t.dataset.fileItems} </span>
            {formatNumber(node.items, lang)}
          </span>
        ) : (
          <span className="w-16" />
        )}
      </div>
      {folder && open ? (
        <ul className="border-t">
          {node.children?.map((child) => (
            <FileBranch key={child.name} node={child} depth={depth + 1} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
