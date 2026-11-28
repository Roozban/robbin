import type { Metadata } from "next";

import { DirectoryPage } from "@/components/researchers/directory-page";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.researcher.directoryTitle,
  description: en.researcher.directorySubtitle,
};

export default function Page() {
  return <DirectoryPage />;
}
