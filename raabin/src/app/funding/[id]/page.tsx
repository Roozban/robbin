import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProjectPage } from "@/components/funding/project-page";
import { getProject, projectIds } from "@/data/projects";

export function generateStaticParams() {
  return projectIds().map((id) => ({ id }));
}

export const dynamicParams = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = getProject(id);
  if (!project) return {};
  return {
    title: project.title.en,
    description: project.summary.en,
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!getProject(id)) notFound();
  return <ProjectPage id={id} />;
}
