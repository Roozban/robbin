import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DatasetPage } from "@/components/datasets/dataset-page";
import { datasetIds, getDataset } from "@/data/datasets";

export function generateStaticParams() {
  return datasetIds().map((id) => ({ id }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const dataset = getDataset(id);
  if (!dataset) return {};
  return {
    title: dataset.title.en,
    description: dataset.summary.en,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!getDataset(id)) notFound();
  return <DatasetPage id={id} />;
}
