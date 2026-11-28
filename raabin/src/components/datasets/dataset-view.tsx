"use client";

import { useSearchParams } from "next/navigation";

import { DatasetPage } from "@/components/datasets/dataset-page";
import { Container } from "@/components/site/page-parts";
import { useStrings } from "@/lib/i18n";

/** Client route for datasets created in this browser. Static export cannot prebuild their ids. */
export function DatasetView() {
  const id = useSearchParams().get("id") ?? "";
  const t = useStrings();
  if (!id) {
    return (
      <Container className="py-16">
        <p>{t.me.missing}</p>
      </Container>
    );
  }
  return <DatasetPage id={id} />;
}
