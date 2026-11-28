"use client";

import Link from "next/link";
import { useState } from "react";

import { Avatar } from "@/components/site/brand";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { getResearcher, researchers } from "@/data/researchers";
import type { Researcher } from "@/data/types";
import { relativeTime } from "@/lib/format";
import { useLanguage } from "@/lib/i18n";
import {
  appendMail,
  removeOwnedDataset,
  setOwnedStatus,
  type MailThread,
  type ProfileEdits,
  updateLibrary,
} from "@/lib/user-library";

export function sampleFollowers(personId: string): Researcher[] {
  return researchers.filter((person) => person.id !== personId).slice(0, 4);
}

export function PeopleDialog({
  open,
  tab,
  onTabChange,
  onOpenChange,
  followers,
  following,
}: {
  open: boolean;
  tab: "followers" | "following";
  onTabChange: (tab: "followers" | "following") => void;
  onOpenChange: (open: boolean) => void;
  followers: Researcher[];
  following: Researcher[];
}) {
  const { t } = useLanguage();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{tab === "followers" ? t.researcher.followersList : t.researcher.followingList}</DialogTitle>
          <DialogDescription>
            {tab === "followers" ? t.researcher.followersSample : t.common.demoNote}
          </DialogDescription>
        </DialogHeader>
        <Tabs value={tab} onValueChange={(value) => onTabChange(value as "followers" | "following")}>
          <TabsList className="w-full">
            <TabsTrigger value="followers" className="flex-1">
              {t.researcher.followersList}
            </TabsTrigger>
            <TabsTrigger value="following" className="flex-1">
              {t.researcher.followingList}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="followers">
            <PersonList people={followers} />
          </TabsContent>
          <TabsContent value="following">
            {following.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t.researcher.followingEmpty}</p>
            ) : (
              <PersonList people={following} />
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function PersonList({ people }: { people: Researcher[] }) {
  const { lang } = useLanguage();
  return (
    <ul className="max-h-72 space-y-2 overflow-auto">
      {people.map((person) => (
        <li key={person.id}>
          <Link href={`/researchers/${person.id}`} className="flex items-center gap-2 rounded-lg border px-2 py-1.5">
            <Avatar initials={person.initials} tint={person.tint} className="size-8" />
            <span className="min-w-0">
              <span className="block truncate text-sm font-medium">{person.name[lang]}</span>
              <span className="text-muted-foreground block truncate text-xs">{person.affiliation[lang]}</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function MessagesDialog({
  open,
  onOpenChange,
  threads,
  selfId,
  username,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  threads: MailThread[];
  selfId: string;
  username: string;
}) {
  const { t, lang } = useLanguage();
  const [activeId, setActiveId] = useState(threads[0]?.id ?? "");
  const [reply, setReply] = useState("");
  const active = threads.find((thread) => thread.id === activeId) ?? threads[0];
  const other = active ? getResearcher(active.withId) : undefined;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t.social.inbox}</DialogTitle>
          <DialogDescription>{t.social.composeHint}</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-[10rem_minmax(0,1fr)]">
          <ul className="max-h-64 space-y-1 overflow-auto">
            {threads.map((thread) => {
              const person = getResearcher(thread.withId);
              return (
                <li key={thread.id}>
                  <button
                    type="button"
                    className={
                      thread.id === active?.id
                        ? "bg-muted w-full rounded-lg px-2 py-1.5 text-start text-sm"
                        : "hover:bg-muted w-full rounded-lg px-2 py-1.5 text-start text-sm"
                    }
                    onClick={() => setActiveId(thread.id)}
                  >
                    {person?.name[lang] ?? thread.withId}
                  </button>
                </li>
              );
            })}
          </ul>
          {active && other ? (
            <div className="min-w-0">
              <p className="text-sm font-medium">{other.name[lang]}</p>
              <ol className="mt-2 max-h-48 space-y-2 overflow-auto">
                {active.messages.map((message) => (
                  <li key={message.id} className="rounded-lg border px-2 py-1.5">
                    <p className="text-muted-foreground text-[11px]">
                      {message.fromId === selfId ? t.social.you : other.name[lang]}
                      {" · "}
                      <time dateTime={message.at}>{relativeTime(message.at, lang, t)}</time>
                    </p>
                    <p className="mt-1 text-sm">{message.body[lang] || message.body.en}</p>
                  </li>
                ))}
              </ol>
              <form
                className="mt-2 flex gap-2"
                onSubmit={(event) => {
                  event.preventDefault();
                  const text = reply.trim();
                  if (!text) return;
                  appendMail(username, active.withId, selfId, text);
                  setReply("");
                }}
              >
                <Input
                  value={reply}
                  placeholder={t.social.replyPlaceholder}
                  onChange={(event) => setReply(event.target.value)}
                  aria-label={t.social.replyPlaceholder}
                />
                <Button type="submit">{t.social.send}</Button>
              </form>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">{t.researcher.followingEmpty}</p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

export function ComposeDialog({
  open,
  onOpenChange,
  person,
  username,
  fromId,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  person: Researcher;
  username: string;
  fromId: string;
}) {
  const { t, lang } = useLanguage();
  const [text, setText] = useState("");
  const [sent, setSent] = useState(false);
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setSent(false);
        onOpenChange(next);
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t.social.composeTitle}</DialogTitle>
          <DialogDescription>
            {t.social.messagePerson(person.name[lang])}
            {" "}
            {t.social.composeHint}
          </DialogDescription>
        </DialogHeader>
        {sent ? (
          <p className="text-sm">{t.social.sent}</p>
        ) : (
          <form
            className="grid gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const body = text.trim();
              if (!body) return;
              appendMail(username, person.id, fromId, body);
              setText("");
              setSent(true);
            }}
          >
            <Textarea
              value={text}
              placeholder={t.social.composePlaceholder}
              aria-label={t.social.composePlaceholder}
              onChange={(event) => setText(event.target.value)}
            />
            <Button type="submit" className="w-fit">{t.social.send}</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function EditProfileDialog({
  open,
  onOpenChange,
  initial,
  username,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: ProfileEdits;
  username: string;
}) {
  const { t } = useLanguage();
  const [value, setValue] = useState(initial);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t.me.edit}</DialogTitle>
          <DialogDescription>{t.common.demoNote}</DialogDescription>
        </DialogHeader>
        <form
          className="grid gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            updateLibrary(username, (library) => ({ ...library, profile: value }));
            onOpenChange(false);
          }}
        >
          <Pair
            label={t.me.fieldTitleEn}
            en={value.title.en}
            fa={value.title.fa}
            onEn={(en) => setValue({ ...value, title: { ...value.title, en } })}
            onFa={(fa) => setValue({ ...value, title: { ...value.title, fa } })}
          />
          <Pair
            label={t.me.fieldAffiliation}
            en={value.affiliation.en}
            fa={value.affiliation.fa}
            onEn={(en) => setValue({ ...value, affiliation: { ...value.affiliation, en } })}
            onFa={(fa) => setValue({ ...value, affiliation: { ...value.affiliation, fa } })}
          />
          <Pair
            label={t.me.fieldLocation}
            en={value.location.en}
            fa={value.location.fa}
            onEn={(en) => setValue({ ...value, location: { ...value.location, en } })}
            onFa={(fa) => setValue({ ...value, location: { ...value.location, fa } })}
          />
          <label className="grid gap-1 text-sm">
            <span>{t.me.fieldBio}</span>
            <Textarea value={value.bio.en} onChange={(event) => setValue({ ...value, bio: { ...value.bio, en: event.target.value } })} />
            <Textarea value={value.bio.fa} onChange={(event) => setValue({ ...value, bio: { ...value.bio, fa: event.target.value } })} />
          </label>
          <Button type="submit" className="w-fit">{t.me.save}</Button>
        </form>
      </DialogContent>
    </Dialog>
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

export function DatasetActions({
  id,
  fixture,
  status,
  username,
}: {
  id: string;
  fixture: boolean;
  status: "draft" | "published";
  username: string;
}) {
  const { t } = useLanguage();
  const href = `/me/publish?${fixture ? "fixture" : "id"}=${id}`;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      <Button asChild size="sm" variant="outline">
        <Link href={href}>{t.me.editItem}</Link>
      </Button>
      {status === "published" ? (
        <Button type="button" size="sm" variant="outline" onClick={() => setOwnedStatus(username, id, fixture, "draft")}>
          {t.me.unpublish}
        </Button>
      ) : (
        <Button type="button" size="sm" variant="outline" onClick={() => setOwnedStatus(username, id, fixture, "published")}>
          {t.me.publishItem}
        </Button>
      )}
      <Button type="button" size="sm" variant="ghost" onClick={() => removeOwnedDataset(username, id, fixture)}>
        {t.me.deleteItem}
      </Button>
    </div>
  );
}
