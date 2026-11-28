import type { Metadata } from "next";

import { CatalogPage } from "@/components/datasets/catalog-page";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.datasets.title,
  description: en.datasets.subtitle,
};

export default function Page() {
  return <CatalogPage />;
}
