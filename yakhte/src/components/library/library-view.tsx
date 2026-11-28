"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { Plus, Search, Upload, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";

import { StorageNotice } from "@/components/app-shell";
import { BackupMenu } from "@/components/library/backup-menu";
import { DocumentCard } from "@/components/library/document-card";
import {
  DeleteDocumentDialog,
  RenameDocumentDialog,
  TagsDialog,
} from "@/components/library/document-dialogs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { db } from "@/lib/db";
import { addFile, countAnnotationsByDocument } from "@/lib/documents";
import { ensureSampleDocument } from "@/lib/review-model";
import { strings } from "@/lib/strings";
import type { Doc } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * The file library: a FLAT list with tags, not nested folders.
 *
 * Folders were considered and dropped: a tree needs moving, breadcrumbs,
 * drag targets, a "where am I" state and a path on every record, for a gain
 * that tags already cover - and a file can carry several tags, where it can
 * only live in one folder.
 */
export function LibraryView() {
  const [query, setQuery] = useState("");
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [isDraggingOver, setDraggingOver] = useState(false);
  const [busy, setBusy] = useState(false);

  const [renaming, setRenaming] = useState<Doc | null>(null);
  const [tagging, setTagging] = useState<Doc | null>(null);
  const [deleting, setDeleting] = useState<Doc | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    void ensureSampleDocument();
  }, []);

  // useLiveQuery re-runs whenever the tables change, so the grid updates
  // itself after an add, a rename or a delete with no manual refresh.
  const documents = useLiveQuery(
    () => db.documents.orderBy("createdAt").reverse().toArray(),
    [],
  );
  const annotationCounts = useLiveQuery(
    () => countAnnotationsByDocument(),
    [],
    {} as Record<string, number>,
  );

  const allTags = useMemo(() => {
    const tags = new Set<string>();
    documents?.forEach((doc) => doc.tags.forEach((tag) => tags.add(tag)));
    return Array.from(tags).sort((a, b) => a.localeCompare(b));
  }, [documents]);

  const visible = useMemo(() => {
    if (!documents) return [];
    const needle = query.trim().toLowerCase();
    return documents.filter((doc) => {
      if (activeTag && !doc.tags.includes(activeTag)) return false;
      if (!needle) return true;
      return (
        doc.name.toLowerCase().includes(needle) ||
        doc.tags.some((tag) => tag.toLowerCase().includes(needle))
      );
    });
  }, [documents, query, activeTag]);

  async function handleFiles(files: FileList | File[]) {
    const list = Array.from(files);
    if (list.length === 0) return;
    setBusy(true);
    let added = 0;
    for (const file of list) {
      try {
        await addFile(file);
        added += 1;
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : strings.common.error,
        );
      }
    }
    setBusy(false);
    if (added > 0) toast.success(strings.library.added(added));
  }

  return (
    <main
      className="flex min-h-0 flex-1 flex-col"
      onDragOver={(event) => {
        event.preventDefault();
        setDraggingOver(true);
      }}
      onDragLeave={(event) => {
        // Only clear when the pointer really left the page, not when it
        // crossed onto a child element.
        if (event.currentTarget.contains(event.relatedTarget as Node)) return;
        setDraggingOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setDraggingOver(false);
        void handleFiles(event.dataTransfer.files);
      }}
    >
      <header className="border-border bg-card flex flex-wrap items-center gap-3 border-b px-6 py-4">
        <div className="mr-auto">
          <h1 className="text-lg font-semibold">{strings.library.title}</h1>
          <p className="text-muted-foreground text-xs">
            {strings.library.subtitle}
          </p>
        </div>

        <div className="relative">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={strings.library.search}
            className="w-56 pl-8"
          />
        </div>

        <BackupMenu />

        <Button onClick={() => fileInputRef.current?.click()} disabled={busy}>
          <Plus className="size-4" />
          {strings.library.addFiles}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          className="hidden"
          onChange={(event) => {
            if (event.target.files) void handleFiles(event.target.files);
            // Reset, so picking the same file twice still fires a change.
            event.target.value = "";
          }}
        />
      </header>

      {allTags.length > 0 && (
        <div className="border-border bg-card flex flex-wrap items-center gap-1.5 border-b px-6 py-2.5">
          <TagChip
            label={strings.library.allTags}
            active={activeTag === null}
            onClick={() => setActiveTag(null)}
          />
          {allTags.map((tag) => (
            <TagChip
              key={tag}
              label={tag}
              active={activeTag === tag}
              onClick={() => setActiveTag(activeTag === tag ? null : tag)}
            />
          ))}
          {activeTag && (
            <button
              type="button"
              onClick={() => setActiveTag(null)}
              className="text-muted-foreground hover:text-foreground ml-1 flex items-center gap-1 text-xs"
            >
              <X className="size-3" />
              {strings.library.clearFilter}
            </button>
          )}
        </div>
      )}

      <div className="min-h-0 flex-1 overflow-y-auto p-6">
        {documents === undefined ? null : visible.length === 0 ? (
          <EmptyState
            hasDocuments={documents.length > 0}
            onAdd={() => fileInputRef.current?.click()}
          />
        ) : (
          <>
            <p className="text-muted-foreground mb-3 text-xs">
              {strings.library.fileCount(visible.length)}
            </p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(200px,1fr))] gap-4">
              {visible.map((doc) => (
                <DocumentCard
                  key={doc.id}
                  doc={doc}
                  annotationCount={annotationCounts?.[doc.id] ?? 0}
                  onRename={() => setRenaming(doc)}
                  onEditTags={() => setTagging(doc)}
                  onDelete={() => setDeleting(doc)}
                />
              ))}
            </ul>
          </>
        )}

        {/* The notice lives in the left rail, which is hidden on a narrow
            window. It must never be the thing that scrolls away. */}
        <StorageNotice className="mt-6 md:hidden" />
      </div>

      {isDraggingOver && (
        <div className="bg-primary/5 border-primary pointer-events-none fixed inset-0 z-50 m-4 flex items-center justify-center rounded-2xl border-2 border-dashed">
          <p className="bg-card flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-medium shadow-lg">
            <Upload className="size-4" />
            {strings.library.dropHere}
          </p>
        </div>
      )}

      {/* Keyed by document: each dialog remounts with the right values. */}
      <RenameDocumentDialog
        key={`rename-${renaming?.id ?? "none"}`}
        doc={renaming}
        onClose={() => setRenaming(null)}
      />
      <TagsDialog
        key={`tags-${tagging?.id ?? "none"}`}
        doc={tagging}
        onClose={() => setTagging(null)}
      />
      <DeleteDocumentDialog doc={deleting} onClose={() => setDeleting(null)} />
    </main>
  );
}

function TagChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-medium transition",
        active
          ? "bg-primary text-primary-foreground"
          : "bg-muted text-muted-foreground hover:text-foreground",
      )}
    >
      {label}
    </button>
  );
}

function EmptyState({
  hasDocuments,
  onAdd,
}: {
  hasDocuments: boolean;
  onAdd: () => void;
}) {
  if (hasDocuments) {
    return (
      <p className="text-muted-foreground py-16 text-center text-sm">
        {strings.library.noResults}
      </p>
    );
  }
  return (
    <button
      type="button"
      onClick={onAdd}
      className="bg-card hover:border-primary/60 flex w-full flex-col items-center gap-2 rounded-2xl border-2 border-dashed border-border px-8 py-16 text-center transition"
    >
      <Upload className="text-muted-foreground size-6" />
      <span className="text-sm font-medium">{strings.library.empty}</span>
      <span className="text-muted-foreground text-xs">
        {strings.library.emptyHint}
      </span>
    </button>
  );
}
