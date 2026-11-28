"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

import { Avatar } from "@/components/site/brand";
import { Container } from "@/components/site/page-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getResearcher } from "@/data/researchers";
import {
  DEMO_ACCOUNTS,
  isYakhtePath,
  safeNext,
  signInDemo,
} from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";
import { useLanguage } from "@/lib/i18n";

export function LoginPage() {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const params = useSearchParams();
  const session = useDemoSession();
  const next = safeNext(params.get("next"));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(false);

  const leave = useCallback(() => {
    if (next && isYakhtePath(next)) {
      window.location.assign(next);
      return;
    }
    router.replace(next ?? "/");
  }, [next, router]);

  useEffect(() => {
    if (!session) return;
    leave();
  }, [session, leave]);

  if (session) return null;

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const signedIn = signInDemo(username.trim(), password);
    if (!signedIn) {
      setError(true);
      return;
    }
    leave();
  }

  return (
    <Container className="max-w-lg py-10 sm:py-16">
      <h1 className="font-heading text-2xl font-semibold tracking-tight sm:text-3xl">
        {t.auth.loginTitle}
      </h1>
      <p className="text-muted-foreground mt-2 text-sm">{t.auth.loginSubtitle}</p>
      {next ? (
        <p className="text-muted-foreground mt-2 text-xs">{t.auth.returnAfter}</p>
      ) : null}

      <form onSubmit={submit} className="border-border bg-card mt-6 space-y-4 rounded-xl border p-4 sm:p-5">
        <div className="space-y-1.5">
          <Label htmlFor="username">{t.auth.username}</Label>
          <Input
            id="username"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            placeholder={t.auth.usernamePlaceholder}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">{t.auth.password}</Label>
          <Input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        {error ? (
          <p className="text-destructive text-sm" role="alert">
            {t.auth.invalid}
          </p>
        ) : null}
        <Button type="submit" className="w-full">
          {t.auth.signIn}
        </Button>
        <p className="text-muted-foreground text-xs leading-relaxed">{t.auth.demoNote}</p>
      </form>

      <section className="border-border bg-muted/40 mt-6 rounded-xl border p-4" aria-labelledby="demo-accounts">
        <h2 id="demo-accounts" className="text-sm font-semibold">
          {t.auth.demoTitle}
        </h2>
        <p className="text-muted-foreground mt-1 text-xs leading-relaxed">{t.auth.demoNote}</p>
        <ul className="mt-3 space-y-3">
          {DEMO_ACCOUNTS.map((account) => {
            const person = getResearcher(account.researcherId);
            const role =
              account.role === "researcher" ? t.auth.roleResearcher : t.auth.roleReviewer;
            return (
              <li key={account.username} className="border-border bg-card rounded-lg border p-3">
                <div className="flex items-center gap-2">
                  {person ? (
                    <Avatar initials={person.initials} tint={person.tint} className="size-8" />
                  ) : null}
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{person ? person.name[lang] : account.username}</p>
                    <p className="text-muted-foreground text-xs">{role}</p>
                  </div>
                </div>
                <dl className="mt-2 space-y-1 text-sm">
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">{t.auth.username}</dt>
                    <dd className="font-mono">{account.username}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-2">
                    <dt className="text-muted-foreground">{t.auth.password}</dt>
                    <dd className="font-mono">{account.password}</dd>
                  </div>
                </dl>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    const signedIn = signInDemo(account.username, account.password);
                    if (signedIn) leave();
                  }}
                >
                  {t.auth.useDemo}
                </Button>
              </li>
            );
          })}
        </ul>
      </section>
    </Container>
  );
}
