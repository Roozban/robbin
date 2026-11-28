"use client";

import Link from "next/link";
import { useState } from "react";

import { RequireSession } from "@/components/auth/require-session";
import { Avatar } from "@/components/site/brand";
import { Container } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { datasetsByAuthor, getDataset } from "@/data/datasets";
import { getProject, projectsFor } from "@/data/projects";
import { getResearcher } from "@/data/researchers";
import { accountFor } from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";
import { formatMoney, formatNumber } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import {
  datasetPath,
  ownerResearcherId,
  ownedToDataset,
  updateLibrary,
  useUserLibrary,
  type OwnedDataset,
  type ProfileEdits,
} from "@/lib/user-library";

export function MePage() {
  return (
    <RequireSession>
      <MeBody />
    </RequireSession>
  );
}

function MeBody() {
  const { t, lang } = useLanguage();
  const session = useDemoSession();
  const bundle = useUserLibrary();
  const account = accountFor(session);
  const person = account ? getResearcher(account.researcherId) : undefined;
  const [editing, setEditing] = useState(false);
  const [notice, setNotice] = useState("");
  if (!session || !bundle || !person) return null;
  const { username, library } = bundle;
  const ownerId = ownerResearcherId(username);
  const profile = library.profile;
  const name = person.name[lang];
  const title = profile?.title[lang] || person.title[lang];
  const affiliation = profile?.affiliation[lang] || person.affiliation[lang];
  const bio = profile?.bio[lang] || person.bio[lang];

  const fixtureItems = datasetsByAuthor(ownerId)
    .filter((dataset) => !library.hidden.includes(dataset.id))
    .map((dataset) => {
      const edit = library.edits[dataset.id];
      return {
        id: dataset.id,
        title: edit?.title[lang] ?? dataset.title[lang],
        status: edit?.status ?? "published",
        fixture: true,
      };
    });
  const ownedItems = library.owned.map((item) => ({
    id: item.id,
    title: item.title[lang] || t.publish.reviewNothing,
    status: item.status,
    fixture: false,
  }));
  const mine = [...ownedItems, ...fixtureItems];
  const saved = library.savedIds.flatMap((id) => {
    const dataset = library.owned.find((item) => item.id === id);
    if (dataset) return [ownedToDataset(dataset, ownerId)];
    const fixture = getDataset(id);
    return fixture ? [fixture] : [];
  });
  const followed = library.followedIds.flatMap((id) => {
    const researcher = getResearcher(id);
    return researcher ? [researcher] : [];
  });
  const projects = projectsFor(ownerId);

  function remove(id: string, fixture: boolean) {
    updateLibrary(username, (current) =>
      fixture
        ? { ...current, hidden: [...current.hidden, id] }
        : { ...current, owned: current.owned.filter((item) => item.id !== id) },
    );
  }

  function setStatus(id: string, fixture: boolean, status: OwnedDataset["status"]) {
    updateLibrary(username, (current) => {
      if (!fixture) {
        return {
          ...current,
          owned: current.owned.map((item) => (item.id === id ? { ...item, status } : item)),
        };
      }
      const dataset = getDataset(id);
      const existing = current.edits[id];
      if (!dataset) return current;
      const base: OwnedDataset = existing ?? {
        id,
        status,
        visibility: "public",
        title: dataset.title,
        summary: dataset.summary,
        description: dataset.description,
        sampleTypes: dataset.sampleTypes,
        modalities: dataset.modalities,
        labels: "",
        licence: dataset.licence,
        imageCount: dataset.imageCount,
        fileCount: dataset.fileCount,
        formats: dataset.formats,
        sizeGb: dataset.sizeGb,
        collaboratorIds: dataset.authorIds.filter((author) => author !== ownerId),
        fundingProjectId: "",
        previewNames: [],
        createdAt: dataset.publishedAt,
        updatedAt: new Date().toISOString(),
      };
      return { ...current, edits: { ...current.edits, [id]: { ...base, status } } };
    });
  }

  return (
    <Container className="py-8">
      <p className="text-primary text-xs font-medium">{t.me.badge}</p>
      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar initials={person.initials} tint={person.tint} className="size-16 text-lg" />
          <div>
            <h1 className="font-heading text-2xl font-semibold">{name}</h1>
            <p className="text-sm">{title}</p>
            <p className="text-muted-foreground text-sm">{affiliation}</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" onClick={() => setEditing((value) => !value)}>
            {t.me.edit}
          </Button>
          <Button asChild>
            <Link href="/me/publish">{t.me.publish}</Link>
          </Button>
        </div>
      </div>
      <p className="text-muted-foreground mt-3 max-w-2xl text-xs leading-relaxed">{t.me.browserNote}</p>
      <p className="mt-2 text-sm">
        <Link href={`/researchers/${person.id}`} className="text-primary hover:underline">
          {t.me.publicLink}
        </Link>
      </p>
      {notice ? <p className="mt-2 text-sm">{notice}</p> : null}

      {editing ? (
        <ProfileForm
          initial={{
            title: profile?.title ?? person.title,
            affiliation: profile?.affiliation ?? person.affiliation,
            location: profile?.location ?? person.location,
            bio: profile?.bio ?? person.bio,
          }}
          onSave={(next) => {
            updateLibrary(username, (current) => ({ ...current, profile: next }));
            setEditing(false);
            setNotice(t.me.saved);
          }}
        />
      ) : (
        <p className="mt-4 max-w-2xl text-sm leading-relaxed">{bio}</p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Stat label={t.me.myDatasets} value={formatNumber(mine.length, lang)} />
        <Stat label={t.me.savedTitle} value={formatNumber(saved.length, lang)} />
        <Stat label={t.me.followedTitle} value={formatNumber(followed.length, lang)} />
        <Stat label={t.me.pledgesTitle} value={formatNumber(library.pledges.length, lang)} />
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.me.myDatasets}</h2>
        <p className="text-muted-foreground mt-1 text-xs">{t.me.actionNote}</p>
        <ul className="mt-3 space-y-2">
          {mine.map((item) => (
            <li key={item.id} className="border-border bg-card flex flex-wrap items-center gap-2 rounded-xl border p-3">
              <Link href={item.status === "published" ? datasetPath(item.id) : `/me/publish?${item.fixture ? "fixture" : "id"}=${item.id}`} className="min-w-0 flex-1 text-sm font-medium hover:underline">
                {item.title}
              </Link>
              <span className="text-muted-foreground text-xs">
                {item.status === "draft" ? t.me.draft : t.me.published}
              </span>
              <Button asChild size="sm" variant="outline">
                <Link href={`/me/publish?${item.fixture ? "fixture" : "id"}=${item.id}`}>{t.me.editItem}</Link>
              </Button>
              {item.status === "published" ? (
                <Button type="button" size="sm" variant="outline" onClick={() => setStatus(item.id, item.fixture, "draft")}>
                  {t.me.unpublish}
                </Button>
              ) : (
                <Button type="button" size="sm" variant="outline" onClick={() => setStatus(item.id, item.fixture, "published")}>
                  {t.me.publishItem}
                </Button>
              )}
              <Button type="button" size="sm" variant="ghost" onClick={() => remove(item.id, item.fixture)}>
                {t.me.deleteItem}
              </Button>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.me.savedTitle}</h2>
        {saved.length === 0 ? (
          <p className="text-muted-foreground mt-2 text-sm">{t.me.savedEmpty}</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {saved.map((dataset) => (
              <li key={dataset.id}>
                <Link href={datasetPath(dataset.id)} className="hover:underline">
                  {dataset.title[lang]}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.me.followedTitle}</h2>
        {followed.length === 0 ? (
          <p className="text-muted-foreground mt-2 text-sm">{t.me.followedEmpty}</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {followed.map((researcher) => (
              <li key={researcher.id}>
                <Link href={`/researchers/${researcher.id}`} className="flex items-center gap-2 text-sm hover:underline">
                  <Avatar initials={researcher.initials} tint={researcher.tint} className="size-7" />
                  {researcher.name[lang]}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">{t.me.fundingTitle}</h2>
        <ul className="mt-2 space-y-1 text-sm">
          {projects.map((project) => (
            <li key={project.id}>
              <Link href={`/funding/${project.id}`} className="hover:underline">
                {project.title[lang]}
              </Link>
            </li>
          ))}
        </ul>
        <h3 className="mt-4 text-sm font-semibold">{t.me.pledgesTitle}</h3>
        <p className="text-muted-foreground mt-1 text-xs">{t.me.pledgesNote}</p>
        <ul className="mt-2 space-y-1 text-sm">
          {library.pledges.map((pledge) => {
            const project = getProject(pledge.projectId);
            return (
              <li key={pledge.id}>
                {project ? project.title[lang] : pledge.projectId} · {formatMoney(pledge.amountUsd, lang)}
              </li>
            );
          })}
        </ul>
      </section>

      <section className="border-border bg-card mt-8 rounded-xl border p-4">
        <h2 className="text-sm font-semibold">{t.me.notifications}</h2>
        <ul className="text-muted-foreground mt-2 space-y-1 text-sm">
          {library.owned.some((item) => item.status === "draft") ? <li>{t.me.notifyDraft}</li> : null}
          {library.owned.some((item) => item.status === "published") ? <li>{t.me.notifyPublished}</li> : null}
          <li>{t.me.pledgesNote}</li>
        </ul>
      </section>
    </Container>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-border bg-card rounded-xl border px-3 py-2">
      <div className="text-xl font-semibold tabular-nums">{value}</div>
      <div className="text-muted-foreground text-xs">{label}</div>
    </div>
  );
}

function ProfileForm({
  initial,
  onSave,
}: {
  initial: ProfileEdits;
  onSave: (value: ProfileEdits) => void;
}) {
  const { t } = useLanguage();
  const [value, setValue] = useState(initial);
  return (
    <form
      className="border-border mt-4 grid gap-3 rounded-xl border p-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSave(value);
      }}
    >
      <Pair label={t.me.fieldTitleEn} en={value.title.en} fa={value.title.fa} onEn={(en) => setValue({ ...value, title: { ...value.title, en } })} onFa={(fa) => setValue({ ...value, title: { ...value.title, fa } })} />
      <Pair label={t.me.fieldAffiliation} en={value.affiliation.en} fa={value.affiliation.fa} onEn={(en) => setValue({ ...value, affiliation: { ...value.affiliation, en } })} onFa={(fa) => setValue({ ...value, affiliation: { ...value.affiliation, fa } })} />
      <Pair label={t.me.fieldLocation} en={value.location.en} fa={value.location.fa} onEn={(en) => setValue({ ...value, location: { ...value.location, en } })} onFa={(fa) => setValue({ ...value, location: { ...value.location, fa } })} />
      <label className="grid gap-1 text-sm">
        <span>{t.me.fieldBio}</span>
        <Textarea value={value.bio.en} onChange={(event) => setValue({ ...value, bio: { ...value.bio, en: event.target.value } })} />
        <Textarea value={value.bio.fa} onChange={(event) => setValue({ ...value, bio: { ...value.bio, fa: event.target.value } })} />
      </label>
      <Button type="submit" className="w-fit">{t.me.save}</Button>
    </form>
  );
}

function Pair({
  label,
  en,
  fa,
  onEn,
  onFa,
}: {
  label: string;
  en: string;
  fa: string;
  onEn: (value: string) => void;
  onFa: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <Input value={en} onChange={(event) => onEn(event.target.value)} />
      <Input value={fa} onChange={(event) => onFa(event.target.value)} />
    </label>
  );
}
