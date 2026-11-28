import { Suspense } from "react";

import { EditorRoute } from "@/components/editor/editor-route";

export default function Page() {
  return (
    <Suspense>
      <EditorRoute />
    </Suspense>
  );
}
