"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useReviewLang } from "@/lib/review-i18n";
import {
  REVIEW_CLASSES,
  REVIEW_PEOPLE,
  SAMPLE_REQUEST_ID,
  readDemoResearcher,
  readReviews,
  saveRequest,
  type Audience,
  type ReviewRequest,
  type ReviewShape,
  type ReviewStatus,
} from "@/lib/review-model";

export function RequestReviewDialog({
  open,
  onOpenChange,
  documentId,
  shapes,
  existing,
  excluded = 0,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  documentId: string;
  shapes: ReviewShape[];
  existing?: ReviewRequest;
  excluded?: number;
}) {
  const { lang, t } = useReviewLang();
  const owner = readDemoResearcher()?.researcherId ?? "n-daneshvar";
  const [audience, setAudience] = useState<Audience>(existing?.audience ?? "everyone");
  const [peopleIds, setPeopleIds] = useState<string[]>(existing?.peopleIds ?? []);
  const [blind, setBlind] = useState(existing?.blind ?? true);
  const [deadline, setDeadline] = useState(existing?.deadline ?? "");
  const [classIds, setClassIds] = useState<string[]>(existing?.classIds ?? REVIEW_CLASSES.map((item) => item.id));
  const [minReviewers, setMinReviewers] = useState(existing?.minReviewers ?? 3);
  const [status, setStatus] = useState<ReviewStatus>(existing?.status ?? "open");
  const [link, setLink] = useState("");
  const [copied, setCopied] = useState(false);

  function share(id: string) {
    const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
    const path = `${base}/review/?id=${encodeURIComponent(id)}`;
    return `${window.location.origin}${path}`;
  }

  function onSave() {
    const id = existing?.id ?? (documentId === "sample-smear" ? SAMPLE_REQUEST_ID : `rev-${documentId}`);
    const current = readReviews().requests.find((item) => item.id === id);
    const next: ReviewRequest = {
      id,
      documentId,
      title: current?.title ?? existing?.title ?? { en: "Annotation review", fa: "بازبینی حاشیه‌نگاری" },
      ownerId: owner,
      audience,
      peopleIds: audience === "people" ? peopleIds : [],
      blind,
      deadline: deadline || null,
      classIds,
      minReviewers,
      status,
      createdAt: current?.createdAt ?? new Date().toISOString(),
      annotations: current?.annotations?.length ? current.annotations : shapes,
    };
    saveRequest(next);
    setLink(share(id));
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-auto sm:max-w-lg" dir={lang === "fa" ? "rtl" : "ltr"}>
        <DialogHeader>
          <DialogTitle>{t.request}</DialogTitle>
          <DialogDescription>
            {t.browser}
            {excluded > 0 ? ` ${t.excluded}` : ""}
          </DialogDescription>
        </DialogHeader>
        <fieldset className="grid gap-1 text-sm">
          <legend className="font-medium">{t.audience}</legend>
          {(["everyone", "followers", "people"] as const).map((value) => (
            <label key={value} className="flex items-center gap-2">
              <input type="radio" name="audience" checked={audience === value} onChange={() => setAudience(value)} />
              {t[value]}
            </label>
          ))}
        </fieldset>
        {audience === "people" ? (
          <fieldset className="grid gap-1 text-sm">
            {REVIEW_PEOPLE.filter((person) => person.id !== owner).map((person) => (
              <label key={person.id} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={peopleIds.includes(person.id)}
                  onChange={() =>
                    setPeopleIds((current) =>
                      current.includes(person.id) ? current.filter((id) => id !== person.id) : [...current, person.id],
                    )
                  }
                />
                {person[lang]}
              </label>
            ))}
          </fieldset>
        ) : null}
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={blind} onChange={(event) => setBlind(event.target.checked)} />
          {t.blind}
        </label>
        <p className="text-muted-foreground text-xs">{t.blindHint}</p>
        <label className="grid gap-1 text-sm">
          <span>{t.deadline}</span>
          <Input type="date" value={deadline} onChange={(event) => setDeadline(event.target.value)} />
        </label>
        <fieldset className="grid gap-1 text-sm">
          <legend className="font-medium">{t.classes}</legend>
          {REVIEW_CLASSES.map((item) => (
            <label key={item.id} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={classIds.includes(item.id)}
                onChange={() =>
                  setClassIds((current) =>
                    current.includes(item.id) ? current.filter((id) => id !== item.id) : [...current, item.id],
                  )
                }
              />
              {item[lang]}
            </label>
          ))}
        </fieldset>
        <label className="grid gap-1 text-sm">
          <span>{t.minReviewers}</span>
          <Input
            type="number"
            min={1}
            value={minReviewers}
            onChange={(event) => setMinReviewers(Number(event.target.value) || 1)}
          />
        </label>
        <label className="grid gap-1 text-sm">
          <span>{t.status}</span>
          <select className="border-input bg-card h-8 rounded-lg border px-2" value={status} onChange={(event) => setStatus(event.target.value as ReviewStatus)}>
            <option value="open">{t.open}</option>
            <option value="closed">{t.closed}</option>
          </select>
        </label>
        <Button type="button" onClick={onSave}>{t.save}</Button>
        {link ? (
          <div className="grid gap-1 text-sm">
            <span>{t.link}</span>
            <Input readOnly value={link} />
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                void navigator.clipboard?.writeText(link);
                setCopied(true);
              }}
            >
              {copied ? t.copied : t.copy}
            </Button>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
