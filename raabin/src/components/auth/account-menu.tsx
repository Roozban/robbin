"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

import { Avatar } from "@/components/site/brand";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { getResearcher } from "@/data/researchers";
import { accountFor, signOutDemo } from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";
import { useLanguage } from "@/lib/i18n";

export function AccountMenu({ compact = false }: { compact?: boolean }) {
  const { t, lang } = useLanguage();
  const router = useRouter();
  const session = useDemoSession();
  const account = accountFor(session);
  const person = account ? getResearcher(account.researcherId) : undefined;

  if (!session || !person) {
    if (compact) {
      return (
        <Link
          href="/login"
          className="hover:bg-muted block rounded-lg px-2.5 py-2.5 text-sm font-medium"
        >
          {t.nav.login}
        </Link>
      );
    }
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/login">{t.nav.login}</Link>
      </Button>
    );
  }

  if (compact) {
    return (
      <button
        type="button"
        className="hover:bg-muted block w-full rounded-lg px-2.5 py-2.5 text-start text-sm font-medium"
        onClick={() => signOutDemo()}
      >
        {t.auth.signOut}
      </button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2" aria-label={t.auth.accountMenu}>
          <Avatar initials={person.initials} tint={person.tint} className="size-5 text-[10px]" />
          <span className="hidden max-w-32 truncate sm:inline">{person.name[lang]}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="min-w-52">
        <DropdownMenuLabel>{person.name[lang]}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="whitespace-nowrap" onSelect={() => router.push(`/researchers/${person.id}`)}>{t.me.menu}</DropdownMenuItem>
        <DropdownMenuItem className="whitespace-nowrap" onSelect={() => router.push("/me/publish")}>{t.me.publish}</DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem className="whitespace-nowrap" onSelect={() => signOutDemo()}>{t.auth.signOut}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
