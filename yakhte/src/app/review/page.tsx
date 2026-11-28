"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

import { ReviewScreen } from "@/components/review/review-screen";
import { SAMPLE_REQUEST_ID } from "@/lib/review-model";

function ReviewRoute() {
  const id = useSearchParams().get("id") ?? SAMPLE_REQUEST_ID;
  return <ReviewScreen requestId={id} />;
}

export default function Page() {
  return (
    <Suspense>
      <ReviewRoute />
    </Suspense>
  );
}
