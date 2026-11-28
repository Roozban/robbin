"use client";

import { useSearchParams } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { DocumentEditor } from "@/components/editor/document-editor";

/** Reads the document id from `?id=`, which is what the static export can host. */
export function EditorRoute() {
  const id = useSearchParams().get("id") ?? "";
  return (
    <AppShell>
      <DocumentEditor documentId={id} />
    </AppShell>
  );
}
