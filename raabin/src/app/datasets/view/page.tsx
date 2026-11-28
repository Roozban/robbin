import { Suspense } from "react";

import { DatasetView } from "@/components/datasets/dataset-view";

export default function Page() {
  return (
    <Suspense>
      <DatasetView />
    </Suspense>
  );
}
