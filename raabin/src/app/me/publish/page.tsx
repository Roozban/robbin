import type { Metadata } from "next";
import { Suspense } from "react";

import { PublishWizard } from "@/components/me/publish-wizard";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.me.publish,
  description: en.me.browserNote,
};

export default function Page() {
  return (
    <Suspense>
      <PublishWizard />
    </Suspense>
  );
}
