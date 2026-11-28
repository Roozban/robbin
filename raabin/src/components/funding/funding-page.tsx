"use client";

import Link from "next/link";
import { useState } from "react";

import { ProjectCard } from "@/components/funding/project-card";
import { PledgeDialog } from "@/components/funding/pledge-dialog";
import { SupporterList } from "@/components/funding/supporter-list";
import { Avatar } from "@/components/site/brand";
import { Container, Notice, PageHeader } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { projects } from "@/data/projects";
import { researchers } from "@/data/researchers";
import { supporters } from "@/data/supporters";
import { useLanguage } from "@/lib/i18n";

export function FundingPage() {
  const { t, lang } = useLanguage();
  const [platformOpen, setPlatformOpen] = useState(false);
  const [personId, setPersonId] = useState<string | null>(null);
  const person = researchers.find((item) => item.id === personId);

  return (
    <>
      <PageHeader title={t.funding.title} subtitle={t.funding.subtitle}>
        <div className="mt-4 max-w-2xl">
          <Notice title={t.funding.notActive} body={t.funding.notActiveBody} />
          <p className="text-muted-foreground mt-3 text-xs leading-relaxed">
            {t.funding.sampleMoney}
          </p>
        </div>
      </PageHeader>

      <Container className="space-y-10 py-8">
        <section>
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            {t.funding.whyTitle}
          </h2>
          <p className="text-muted-foreground mt-2 max-w-2xl text-sm leading-relaxed">
            {t.funding.whyBody}
          </p>
        </section>

        <section>
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            {t.funding.waysTitle}
          </h2>
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-3">
            <li className="border-border bg-card flex flex-col rounded-xl border p-4">
              <h3 className="text-sm font-semibold">{t.funding.wayPlatformTitle}</h3>
              <p className="text-muted-foreground mt-1 flex-1 text-sm leading-relaxed">
                {t.funding.wayPlatformBody}
              </p>
              <Button type="button" className="mt-4 w-fit" onClick={() => setPlatformOpen(true)}>
                {t.funding.supportPlatform}
              </Button>
            </li>
            <li className="border-border bg-card flex flex-col rounded-xl border p-4">
              <h3 className="text-sm font-semibold">{t.funding.wayProjectTitle}</h3>
              <p className="text-muted-foreground mt-1 flex-1 text-sm leading-relaxed">
                {t.funding.wayProjectBody}
              </p>
              <Button asChild variant="outline" className="mt-4 w-fit">
                <a href="#projects">{t.funding.viewProject}</a>
              </Button>
            </li>
            <li className="border-border bg-card flex flex-col rounded-xl border p-4">
              <h3 className="text-sm font-semibold">{t.funding.wayResearcherTitle}</h3>
              <p className="text-muted-foreground mt-1 flex-1 text-sm leading-relaxed">
                {t.funding.wayResearcherBody}
              </p>
              <Button asChild variant="outline" className="mt-4 w-fit">
                <a href="#researchers">{t.nav.researchers}</a>
              </Button>
            </li>
          </ul>
        </section>

        <section id="projects">
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            {t.funding.wayProjectTitle}
          </h2>
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-2">
            {projects.map((project) => (
              <li key={project.id} className="min-w-0">
                <ProjectCard project={project} />
              </li>
            ))}
          </ul>
        </section>

        <section id="researchers">
          <h2 className="font-heading text-xl font-semibold tracking-tight">
            {t.funding.wayResearcherTitle}
          </h2>
          <p className="text-muted-foreground mt-1 text-xs">{t.researcher.directorySubtitle}</p>
          <ul className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
            {researchers.map((item) => (
              <li
                key={item.id}
                className="border-border bg-card flex items-center gap-3 rounded-xl border p-3"
              >
                <Link href={`/researchers/${item.id}`} aria-label={item.name[lang]} className="shrink-0">
                  <Avatar initials={item.initials} tint={item.tint} className="size-10" />
                </Link>
                <div className="min-w-0 flex-1">
                  <Link href={`/researchers/${item.id}`} className="block truncate text-sm font-semibold hover:underline">
                    {item.name[lang]}
                  </Link>
                  <p className="text-muted-foreground truncate text-xs">{item.affiliation[lang]}</p>
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => setPersonId(item.id)}>
                  {t.funding.supportResearcher}
                </Button>
              </li>
            ))}
          </ul>
        </section>

        <section className="border-border bg-card rounded-xl border p-4">
          <h2 className="text-sm font-semibold">{t.funding.supportersTitle}</h2>
          <p className="text-muted-foreground mt-1 text-xs leading-relaxed">
            {t.funding.supportersNote}
          </p>
          <div className="mt-4">
            <SupporterList entries={supporters} />
          </div>
        </section>
      </Container>

      <PledgeDialog
        open={platformOpen}
        onOpenChange={setPlatformOpen}
        title={t.funding.supportPlatform}
      />
      <PledgeDialog
        open={person != null}
        onOpenChange={(open) => {
          if (!open) setPersonId(null);
        }}
        title={person ? `${t.funding.supportResearcher}: ${person.name[lang]}` : t.funding.supportResearcher}
      />
    </>
  );
}
