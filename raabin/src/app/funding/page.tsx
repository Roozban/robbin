import type { Metadata } from "next";

import { FundingPage } from "@/components/funding/funding-page";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.funding.title,
  description: en.funding.subtitle,
};

export default function Page() {
  return <FundingPage />;
}
