import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ResearcherProfilePage } from "@/components/researchers/profile-page";
import { getResearcher, researcherIds } from "@/data/researchers";

export function generateStaticParams() {
  return researcherIds().map((id) => ({ id }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const person = getResearcher(id);
  if (!person) return {};
  return {
    title: person.name.en,
    description: person.bio.en,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!getResearcher(id)) notFound();
  return <ResearcherProfilePage id={id} />;
}
