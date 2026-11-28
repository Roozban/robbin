"use client";

import Link from "next/link";

import { Container } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n";

/**
 * Placeholder home page.
 *
 * Replaced once the dataset pages exist - those carry the demo, and the
 * home page is built around them rather than the other way round.
 */
export function HomePage() {
  const { t } = useLanguage();

  return (
    <Container className="py-20">
      <h1 className="font-heading text-3xl font-semibold tracking-tight">
        {t.home.heroTitle}
      </h1>
      <p className="text-muted-foreground mt-3 max-w-2xl">{t.home.heroBody}</p>
      <div className="mt-6 flex gap-2">
        <Button asChild size="lg">
          <Link href="/datasets">{t.home.heroPrimary}</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link href="/publish">{t.home.heroSecondary}</Link>
        </Button>
      </div>
    </Container>
  );
}
