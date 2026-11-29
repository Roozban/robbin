"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";

import { RequireSession } from "@/components/auth/require-session";
import { DemoNote } from "@/components/site/demo-note";
import { Container } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getDataset } from "@/data/datasets";
import { projects } from "@/data/projects";
import { researchers } from "@/data/researchers";
import { licences, modalities, sampleTypes } from "@/data/taxonomy";
import type { LicenceId, ModalityId, SampleTypeId } from "@/data/types";
import { accountFor } from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";
import { useLanguage } from "@/lib/i18n";
import {
  newOwnedId,
  ownerResearcherId,
  readLibrary,
  setPreviewUrls,
  updateLibrary,
  type OwnedDataset,
} from "@/lib/user-library";

const STEPS = [
  "stepBasics",
  "stepStory",
  "stepTaxonomy",
  "stepFiles",
  "stepPictures",
  "stepPeople",
  "stepReview",
] as const;

function blank(): OwnedDataset {
  const now = new Date().toISOString();
  return {
    id: newOwnedId(),
    status: "draft",
    visibility: "public",
    title: { en: "", fa: "" },
    summary: { en: "", fa: "" },
    description: [{ en: "", fa: "" }],
    sampleTypes: [],
    modalities: [],
    labels: "",
    licence: "cc-by-4.0",
    imageCount: 0,
    fileCount: 0,
    formats: ["JPG"],
    sizeGb: 0,
    collaboratorIds: [],
    fundingProjectId: "",
    previewNames: [],
    createdAt: now,
    updatedAt: now,
  };
}

function fromFixture(id: string): OwnedDataset | null {
  const dataset = getDataset(id);
  if (!dataset) return null;
  return {
    ...blank(),
    id,
    status: "published",
    title: dataset.title,
    summary: dataset.summary,
    description: dataset.description,
    sampleTypes: dataset.sampleTypes,
    modalities: dataset.modalities,
    licence: dataset.licence,
    imageCount: dataset.imageCount,
    fileCount: dataset.fileCount,
    formats: dataset.formats,
    sizeGb: dataset.sizeGb,
    collaboratorIds: dataset.authorIds.slice(1),
    createdAt: dataset.publishedAt,
    updatedAt: dataset.updatedAt,
  };
}

export function PublishWizard() {
  return (
    <RequireSession>
      <WizardBody />
    </RequireSession>
  );
}

function WizardBody() {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const session = useDemoSession();
  const username = session?.username ?? "";
  const ownerId = ownerResearcherId(username);
  const existingId = params.get("id");
  const fixtureId = params.get("fixture");
  const initial = useMemo(() => {
    if (!username) return blank();
    const library = readLibrary(username);
    if (existingId) return library.owned.find((item) => item.id === existingId) ?? blank();
    if (fixtureId) return library.edits[fixtureId] ?? fromFixture(fixtureId) ?? blank();
    return blank();
  }, [username, existingId, fixtureId]);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<OwnedDataset>(initial);
  const [previews, setPreviews] = useState<string[]>([]);
  const [error, setError] = useState(false);
  const account = accountFor(session);

  function patch(partial: Partial<OwnedDataset>) {
    setDraft((current) => ({ ...current, ...partial, updatedAt: new Date().toISOString() }));
  }

  function valid() {
    return (
      draft.title.en.trim() &&
      draft.title.fa.trim() &&
      draft.sampleTypes.length > 0 &&
      draft.licence
    );
  }

  function persist(status: OwnedDataset["status"]) {
    if (status === "published" && !valid()) {
      setError(true);
      setStep(0);
      return;
    }
    const next = { ...draft, status, visibility: status === "draft" ? draft.visibility : draft.visibility };
    if (previews.length) setPreviewUrls(next.id, previews);
    updateLibrary(username, (library) => {
      if (fixtureId || library.edits[next.id] || getDataset(next.id)) {
        return { ...library, edits: { ...library.edits, [next.id]: next }, hidden: library.hidden.filter((id) => id !== next.id) };
      }
      const owned = library.owned.some((item) => item.id === next.id)
        ? library.owned.map((item) => (item.id === next.id ? next : item))
        : [next, ...library.owned];
      return { ...library, owned };
    });
    router.push(status === "published" ? "/datasets" : "/me");
  }

  const stepName = t.me[STEPS[step]];

  return (
    <Container className="max-w-3xl py-8">
      <DemoNote />
      <h1 className="font-heading mt-2 text-2xl font-semibold">{t.me.publish}</h1>
      <p className="text-muted-foreground mt-1 text-sm">
        {t.publish.step(step + 1, STEPS.length)} · {stepName}
      </p>
      <ol className="mt-4 flex flex-wrap gap-1">
        {STEPS.map((name, index) => (
          <li key={name}>
            <button
              type="button"
              className={
                index === step
                  ? "bg-primary text-primary-foreground rounded-full px-2.5 py-1 text-xs"
                  : "bg-muted text-muted-foreground rounded-full px-2.5 py-1 text-xs"
              }
              onClick={() => setStep(index)}
            >
              {t.me[name]}
            </button>
          </li>
        ))}
      </ol>

      <div className="border-border bg-card mt-4 space-y-4 rounded-xl border p-4">
        {error ? <p className="text-destructive text-sm">{t.me.required}</p> : null}
        {step === 0 ? (
          <div className="grid gap-3">
            <Field label={t.me.fieldTitleEn} value={draft.title.en} onChange={(en) => patch({ title: { ...draft.title, en } })} />
            <Field label={t.me.fieldTitleFa} value={draft.title.fa} onChange={(fa) => patch({ title: { ...draft.title, fa } })} />
            <Field label={t.me.fieldSummaryEn} value={draft.summary.en} onChange={(en) => patch({ summary: { ...draft.summary, en } })} />
            <Field label={t.me.fieldSummaryFa} value={draft.summary.fa} onChange={(fa) => patch({ summary: { ...draft.summary, fa } })} />
          </div>
        ) : null}
        {step === 1 ? (
          <div className="grid gap-3">
            <Area label={t.me.fieldBodyEn} value={draft.description[0]?.en ?? ""} onChange={(en) => patch({ description: [{ en, fa: draft.description[0]?.fa ?? "" }] })} />
            <Area label={t.me.fieldBodyFa} value={draft.description[0]?.fa ?? ""} onChange={(fa) => patch({ description: [{ en: draft.description[0]?.en ?? "", fa }] })} />
          </div>
        ) : null}
        {step === 2 ? (
          <div className="space-y-4">
            <Choices
              legend={t.datasets.filterSampleType}
              options={sampleTypes.map((item) => ({ id: item.id, label: item.label[lang] }))}
              selected={draft.sampleTypes}
              onChange={(sampleTypes) => patch({ sampleTypes: sampleTypes as SampleTypeId[] })}
            />
            <Choices
              legend={t.datasets.filterModality}
              options={modalities.map((item) => ({ id: item.id, label: item.label[lang] }))}
              selected={draft.modalities}
              onChange={(modalities) => patch({ modalities: modalities as ModalityId[] })}
            />
            <Field label={t.me.fieldLabels} value={draft.labels} onChange={(labels) => patch({ labels })} />
          </div>
        ) : null}
        {step === 3 ? (
          <div className="grid gap-3">
            <label className="grid gap-1 text-sm">
              <span>{t.datasets.filterLicence}</span>
              <select
                className="border-input bg-card h-9 rounded-lg border px-2"
                value={draft.licence}
                onChange={(event) => patch({ licence: event.target.value as LicenceId })}
              >
                {licences.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label[lang]}
                  </option>
                ))}
              </select>
            </label>
            <Field label={t.me.fieldImages} value={String(draft.imageCount)} onChange={(value) => patch({ imageCount: Number(value) || 0 })} />
            <Field label={t.me.fieldFiles} value={String(draft.fileCount)} onChange={(value) => patch({ fileCount: Number(value) || 0 })} />
            <Field label={t.me.fieldFormats} value={draft.formats.join(", ")} onChange={(value) => patch({ formats: value.split(",").map((item) => item.trim()).filter(Boolean) })} />
            <Field label={t.me.fieldSize} value={String(draft.sizeGb)} onChange={(value) => patch({ sizeGb: Number(value) || 0 })} />
          </div>
        ) : null}
        {step === 4 ? (
          <div>
            <Label htmlFor="previews">{t.me.fieldPreviews}</Label>
            <p className="text-muted-foreground mt-1 text-xs">{t.me.fieldPreviewsHint}</p>
            <input
              id="previews"
              className="mt-2 block text-sm"
              type="file"
              accept="image/*"
              multiple
              onChange={(event) => {
                const files = [...(event.target.files ?? [])];
                setPreviews(files.map((file) => URL.createObjectURL(file)));
                patch({ previewNames: files.map((file) => file.name) });
              }}
            />
            <ul className="mt-3 grid grid-cols-3 gap-2">
              {previews.map((url) => (
                <li key={url}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="aspect-4/3 w-full rounded-lg object-cover" />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
        {step === 5 ? (
          <div className="space-y-4">
            <Choices
              legend={t.me.fieldCollaborators}
              options={researchers
                .filter((person) => person.id !== ownerId)
                .map((person) => ({ id: person.id, label: person.name[lang] }))}
              selected={draft.collaboratorIds}
              onChange={(collaboratorIds) => patch({ collaboratorIds })}
            />
            <label className="grid gap-1 text-sm">
              <span>{t.me.fieldFunding}</span>
              <select
                className="border-input bg-card h-9 rounded-lg border px-2"
                value={draft.fundingProjectId}
                onChange={(event) => patch({ fundingProjectId: event.target.value })}
              >
                <option value="">{t.me.fieldNone}</option>
                {projects.map((project) => (
                  <option key={project.id} value={project.id}>
                    {project.title[lang]}
                  </option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend className="text-sm font-medium">{t.me.fieldVisibility}</legend>
              <label className="mt-2 flex items-center gap-2 text-sm">
                <input type="radio" name="visibility" checked={draft.visibility === "public"} onChange={() => patch({ visibility: "public" })} />
                {t.me.visibilityPublic}
              </label>
              <label className="mt-1 flex items-center gap-2 text-sm">
                <input type="radio" name="visibility" checked={draft.visibility === "private"} onChange={() => patch({ visibility: "private" })} />
                {t.me.visibilityPrivate}
              </label>
            </fieldset>
          </div>
        ) : null}
        {step === 6 ? (
          <div className="space-y-2 text-sm">
            <h2 className="font-semibold">{t.publish.reviewTitle}</h2>
            <p>{draft.title[lang] || t.publish.reviewNothing}</p>
            <p className="text-muted-foreground">{draft.summary[lang]}</p>
            <p>{draft.description[0]?.[lang]}</p>
            <p>{draft.sampleTypes.join(", ") || t.publish.reviewNothing}</p>
            <p>{draft.modalities.join(", ")}</p>
            <p>{draft.labels}</p>
            <p>{draft.licence}</p>
            <p>
              {draft.imageCount} · {draft.fileCount} · {draft.formats.join(", ")} · {draft.sizeGb}
            </p>
            <p>{draft.previewNames.join(", ") || t.publish.reviewNothing}</p>
            <p>
              {account ? researchers.find((person) => person.id === ownerId)?.name[lang] : ""}
              {draft.collaboratorIds.length ? `, ${draft.collaboratorIds.join(", ")}` : ""}
            </p>
            <p>{draft.fundingProjectId || t.me.fieldNone}</p>
            <p>{draft.visibility === "public" ? t.me.visibilityPublic : t.me.visibilityPrivate}</p>
            <ul className="grid grid-cols-3 gap-2">
              {previews.map((url) => (
                <li key={url}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={url} alt="" className="aspect-4/3 w-full rounded-lg object-cover" />
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button type="button" variant="outline" disabled={step === 0} onClick={() => setStep((value) => value - 1)}>
          {t.publish.back}
        </Button>
        {step < STEPS.length - 1 ? (
          <Button type="button" onClick={() => setStep((value) => value + 1)}>
            {t.publish.next}
          </Button>
        ) : null}
        <Button type="button" variant="secondary" onClick={() => persist("draft")}>
          {t.me.saveDraft}
        </Button>
        <Button type="button" onClick={() => persist("published")}>
          {t.me.publishNow}
        </Button>
      </div>
    </Container>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <Input value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Area({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span>{label}</span>
      <Textarea value={value} onChange={(event) => onChange(event.target.value)} />
    </label>
  );
}

function Choices({
  legend,
  options,
  selected,
  onChange,
}: {
  legend: string;
  options: { id: string; label: string }[];
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  return (
    <fieldset>
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="mt-2 grid gap-1">
        {options.map((option) => (
          <label key={option.id} className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={selected.includes(option.id)}
              onChange={() =>
                onChange(
                  selected.includes(option.id)
                    ? selected.filter((id) => id !== option.id)
                    : [...selected, option.id],
                )
              }
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
