"use client";

import { X } from "lucide-react";
import { useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  deleteDocument,
  renameDocument,
  setDocumentTags,
} from "@/lib/documents";
import { useStrings } from "@/lib/i18n";
import type { Doc } from "@/lib/types";

export function RenameDocumentDialog({
  doc,
  onClose,
}: {
  doc: Doc | null;
  onClose: () => void;
}) {
  const t = useStrings();
  // The parent gives this dialog a key per document, so it remounts and
  // this initial value is always the right one. No copying props into state.
  const [name, setName] = useState(doc?.name ?? "");

  async function save() {
    if (doc) await renameDocument(doc.id, name);
    onClose();
  }

  return (
    <Dialog open={doc !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.library.renameTitle}</DialogTitle>
        </DialogHeader>
        <Input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={t.library.renamePlaceholder}
          onKeyDown={(event) => {
            if (event.key === "Enter") void save();
          }}
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button onClick={() => void save()}>{t.common.save}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function TagsDialog({
  doc,
  onClose,
}: {
  doc: Doc | null;
  onClose: () => void;
}) {
  const t = useStrings();
  const [tags, setTags] = useState<string[]>(doc?.tags ?? []);
  const [draft, setDraft] = useState("");

  function addDraft() {
    const value = draft.trim();
    if (!value || tags.includes(value)) {
      setDraft("");
      return;
    }
    setTags([...tags, value]);
    setDraft("");
  }

  async function save() {
    if (doc) {
      // Anything still sitting in the box counts as typed.
      const pending = draft.trim();
      const next = pending && !tags.includes(pending) ? [...tags, pending] : tags;
      await setDocumentTags(doc.id, next);
    }
    onClose();
  }

  return (
    <Dialog open={doc !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.library.tags}</DialogTitle>
          <DialogDescription>{doc?.name}</DialogDescription>
        </DialogHeader>

        {tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                {tag}
                <button
                  type="button"
                  aria-label={`${t.common.remove} ${tag}`}
                  onClick={() => setTags(tags.filter((t) => t !== tag))}
                  className="hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              </Badge>
            ))}
          </div>
        )}

        <Input
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={t.library.tagsPlaceholder}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              event.preventDefault();
              addDraft();
            }
          }}
        />

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button onClick={() => void save()}>{t.common.save}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function DeleteDocumentDialog({
  doc,
  onClose,
}: {
  doc: Doc | null;
  onClose: () => void;
}) {
  const t = useStrings();
  return (
    <Dialog open={doc !== null} onOpenChange={(open) => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t.library.deleteTitle}</DialogTitle>
          <DialogDescription className="text-left">
            {doc?.name}
            <br />
            {t.library.deleteBody}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {t.common.cancel}
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              if (doc) await deleteDocument(doc.id);
              onClose();
            }}
          >
            {t.library.delete}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
