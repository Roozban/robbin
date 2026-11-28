"use client";

import Link from "next/link";

import { Container } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { useStrings } from "@/lib/i18n";

export default function NotFound() {
  const t = useStrings();

  return (
    <Container className="py-24 text-center">
      <p className="text-muted-foreground text-sm font-medium tabular-nums">404</p>
      <h1 className="font-heading mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
        {t.common.notFound}
      </h1>
      <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">
        {t.common.notFoundBody}
      </p>
      <Button asChild className="mt-6">
        <Link href="/">{t.common.backHome}</Link>
      </Button>
    </Container>
  );
}
