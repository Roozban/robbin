import type { Metadata } from "next";

import { AboutPage } from "@/components/about/about-page";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.about.title,
  description: en.about.missionBody,
};

export default function Page() {
  return <AboutPage />;
}
