"use client";

import { Download, FileJson, FileImage, Image as ImageIcon } from "lucide-react";
import { useState, type RefObject } from "react";
import { toast } from "sonner";
import type Konva from "konva";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  annotationFileName,
  annotationJsonBlob,
  downloadBlob,
  flattenedFileName,
  originalFileName,
  renderFlattenedPng,
} from "@/lib/export";
import { strings } from "@/lib/strings";
import type { Doc } from "@/lib/types";
import { useEditorStore } from "@/store/editor-store";

/**
 * The three artifacts, offered separately and together. See lib/export.ts
 * for why the PNG is the one that does not count as the record.
 */
export function ExportMenu({
  doc,
  stageRef,
}: {
  doc: Doc;
  stageRef: RefObject<Konva.Stage | null>;
}) {
  const annotations = useEditorStore((s) => s.present);
  const [busy, setBusy] = useState(false);

  function exportOriginal() {
    downloadBlob(doc.blob, originalFileName(doc));
  }

  function exportJson() {
    downloadBlob(annotationJsonBlob(doc, annotations), annotationFileName(doc));
  }

  async function exportPng() {
    const stage = stageRef.current;
    if (!stage) return;
    setBusy(true);
    try {
      const blob = await renderFlattenedPng(stage, doc);
      downloadBlob(blob, flattenedFileName(doc));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : strings.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function exportAll() {
    exportOriginal();
    exportJson();
    await exportPng();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" variant="outline" disabled={busy}>
          <Download className="size-4" />
          {strings.exportPanel.title}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>{strings.exportPanel.title}</DropdownMenuLabel>

        <DropdownMenuItem onSelect={exportOriginal}>
          <ImageIcon className="size-4" />
          <ItemText
            title={strings.exportPanel.original}
            hint={strings.exportPanel.originalHint}
          />
        </DropdownMenuItem>

        <DropdownMenuItem onSelect={exportJson}>
          <FileJson className="size-4" />
          <ItemText
            title={strings.exportPanel.json}
            hint={strings.exportPanel.jsonHint}
          />
        </DropdownMenuItem>

        <DropdownMenuItem onSelect={() => void exportPng()}>
          <FileImage className="size-4" />
          <ItemText
            title={strings.exportPanel.png}
            hint={strings.exportPanel.pngHint}
          />
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuItem onSelect={() => void exportAll()}>
          <Download className="size-4" />
          {strings.exportPanel.exportAll}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function ItemText({ title, hint }: { title: string; hint: string }) {
  return (
    <span className="flex min-w-0 flex-col">
      <span className="text-sm">{title}</span>
      <span className="text-muted-foreground text-xs leading-snug">{hint}</span>
    </span>
  );
}
