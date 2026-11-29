"use client";

import { useState } from "react";

import { DemoNote } from "@/components/site/demo-note";
import { Breadcrumbs, Container } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { researchers } from "@/data/researchers";
import { useLanguage } from "@/lib/i18n";

export function AboutPage() {
  const { t, lang } = useLanguage();
  const [sent, setSent] = useState(false);
  const team = researchers.slice(0, 4);

  return (
    <Container className="py-8">
      <Breadcrumbs items={[{ href: "/", label: t.nav.home }, { label: t.about.breadcrumb }]} />
      <h1 className="font-heading mt-4 text-3xl font-semibold tracking-tight">{t.about.title}</h1>
      <DemoNote className="mt-3 max-w-2xl" />

      <section className="mt-8 max-w-2xl space-y-3">
        <h2 className="text-lg font-semibold">{t.about.missionTitle}</h2>
        <p className="text-sm leading-relaxed">{t.about.missionBody}</p>
        <p className="text-sm leading-relaxed">{t.about.missionBody2}</p>
      </section>

      <section className="mt-8 grid gap-3 sm:grid-cols-3">
        {[
          [t.about.value1Title, t.about.value1Body],
          [t.about.value2Title, t.about.value2Body],
          [t.about.value3Title, t.about.value3Body],
        ].map(([title, body]) => (
          <article key={title} className="border-border bg-card rounded-xl border p-4">
            <h2 className="text-sm font-semibold">{title}</h2>
            <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{body}</p>
          </article>
        ))}
      </section>

      <section id="docs" className="mt-10 max-w-2xl scroll-mt-24">
        <h2 className="text-lg font-semibold">{t.about.docsTitle}</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t.about.docsBody}</p>
      </section>
      <section id="licences" className="mt-6 max-w-2xl scroll-mt-24">
        <h2 className="text-lg font-semibold">{t.about.licencesTitle}</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t.about.licencesBody}</p>
      </section>
      <section id="terms" className="mt-6 max-w-2xl scroll-mt-24">
        <h2 className="text-lg font-semibold">{t.about.termsTitle}</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t.about.termsBody}</p>
      </section>
      <section id="privacy" className="mt-6 max-w-2xl scroll-mt-24">
        <h2 className="text-lg font-semibold">{t.about.privacyTitle}</h2>
        <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{t.about.privacyBody}</p>
      </section>

      <section id="team" className="mt-10 scroll-mt-24">
        <h2 className="text-lg font-semibold">{t.about.teamTitle}</h2>
        <DemoNote className="mt-2" />
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {team.map((person) => (
            <li key={person.id} className="rounded-xl border px-3 py-2 text-sm">
              <p className="font-medium">{person.name[lang]}</p>
              <p className="text-muted-foreground text-xs">{person.title[lang]}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="contact" className="mt-10 max-w-lg scroll-mt-24">
        <h2 className="text-lg font-semibold">{t.about.contactTitle}</h2>
        <p className="text-muted-foreground mt-2 text-sm">{t.about.contactBody}</p>
        <p className="mt-1 text-sm">{t.about.address}</p>
        {sent ? (
          <p className="mt-4 text-sm">{t.about.contactSent}</p>
        ) : (
          <form
            className="mt-4 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <Label htmlFor="contact-name">{t.about.contactName}</Label>
            <Input id="contact-name" name="name" />
            <Label htmlFor="contact-email">{t.about.contactEmail}</Label>
            <Input id="contact-email" name="email" type="email" />
            <Label htmlFor="contact-message">{t.about.contactMessage}</Label>
            <Textarea id="contact-message" name="message" />
            <DemoNote />
            <Button type="submit" className="w-fit">{t.about.contactSend}</Button>
          </form>
        )}
      </section>
    </Container>
  );
}
