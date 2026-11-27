"use client";

import { useParams } from "next/navigation";

import { AppShell } from "@/components/app-shell";
import { DocumentEditor } from "@/components/editor/document-editor";

/**
 * A client component on purpose: everything it needs is in IndexedDB, in
 * this browser. There is no server to ask.
 */
export default function EditorPage() {
  const params = useParams<{ id: string }>();
  return (
    <AppShell>
      <DocumentEditor documentId={params.id} />
    </AppShell>
  );
}
