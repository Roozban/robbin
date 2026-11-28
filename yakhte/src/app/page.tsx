"use client";

import { AppShell } from "@/components/app-shell";
import { LibraryView } from "@/components/library/library-view";

export default function LibraryPage() {
  return (
    <AppShell>
      <LibraryView />
    </AppShell>
  );
}
