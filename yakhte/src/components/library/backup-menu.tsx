"use client";

import { Archive, Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { backupFileName, createBackupZip, restoreBackupZip } from "@/lib/backup";
import { downloadBlob } from "@/lib/export";
import { useStrings } from "@/lib/i18n";

/** Back the whole library up to a ZIP, and read one back in. */
export function BackupMenu() {
  const t = useStrings();
  const [busy, setBusy] = useState(false);
  const restoreInputRef = useRef<HTMLInputElement>(null);

  async function backup() {
    setBusy(true);
    try {
      downloadBlob(await createBackupZip(), backupFileName());
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t.common.error);
    } finally {
      setBusy(false);
    }
  }

  async function restore(file: File) {
    setBusy(true);
    try {
      const count = await restoreBackupZip(file);
      toast.success(t.backup.done(count));
    } catch {
      toast.error(t.backup.failed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" disabled={busy}>
            <Archive className="size-4" />
            {busy ? t.backup.working : t.backup.title}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-72">
          <DropdownMenuLabel>{t.backup.title}</DropdownMenuLabel>

          <DropdownMenuItem onSelect={() => void backup()}>
            <Download className="size-4" />
            <span className="flex min-w-0 flex-col">
              <span className="text-sm">{t.backup.backupAll}</span>
              <span className="text-muted-foreground text-xs leading-snug">
                {t.backup.backupHint}
              </span>
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem onSelect={() => restoreInputRef.current?.click()}>
            <Upload className="size-4" />
            <span className="flex min-w-0 flex-col">
              <span className="text-sm">{t.backup.restore}</span>
              <span className="text-muted-foreground text-xs leading-snug">
                {t.backup.restoreHint}
              </span>
            </span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <input
        ref={restoreInputRef}
        type="file"
        accept=".zip,application/zip"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void restore(file);
          event.target.value = "";
        }}
      />
    </>
  );
}
