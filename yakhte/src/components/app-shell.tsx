"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { HardDrive, Images } from "lucide-react";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { strings } from "@/lib/strings";
import { cn } from "@/lib/utils";

/**
 * The frame around every page: the narrow left rail from the client's
 * mockup, plus the permanent reminder that nothing here leaves the browser.
 */
export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-dvh">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">{children}</div>
    </div>
  );
}

function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="border-sidebar-border bg-sidebar hidden w-56 shrink-0 flex-col border-r px-3 py-4 md:flex">
      <Link href="/" className="flex items-center gap-2.5 px-2 py-1">
        <Logo />
        <span className="text-[15px] font-semibold tracking-tight">
          {strings.app.name}
        </span>
      </Link>

      <nav className="mt-6 flex flex-col gap-0.5">
        <NavLink
          href="/"
          icon={<Images className="size-4" />}
          label={strings.nav.library}
          active={pathname === "/"}
        />
      </nav>

      <div className="mt-auto">
        <StorageNotice />
      </div>
    </aside>
  );
}

function NavLink({
  href,
  icon,
  label,
  active,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition",
        active
          ? "bg-sidebar-accent text-sidebar-accent-foreground"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      {icon}
      {label}
    </Link>
  );
}

/**
 * Permanent, not a toast: the one thing a user of a browser-only tool has to
 * understand is that clearing site data destroys their work.
 */
export function StorageNotice({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className={cn(
          "border-border bg-muted/50 rounded-xl border p-3 text-xs",
          className,
        )}
      >
        <p className="text-foreground flex items-start gap-2 font-medium">
          <HardDrive className="mt-px size-3.5 shrink-0" />
          <span>{strings.storageNotice.short}</span>
        </p>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-primary mt-1.5 ml-5.5 underline-offset-2 hover:underline"
        >
          {strings.storageNotice.learnMore}
        </button>
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{strings.storageNotice.short}</DialogTitle>
            <DialogDescription className="text-left leading-relaxed">
              {strings.storageNotice.long}
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </>
  );
}

/** The mark from the client's branding: overlapping cells. */
function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="size-7" aria-hidden="true">
      <circle cx="11" cy="11" r="7" fill="oklch(0.53 0.21 272)" />
      <circle cx="21" cy="14" r="5" fill="oklch(0.62 0.17 275)" opacity="0.75" />
      <circle cx="15" cy="22" r="6" fill="oklch(0.57 0.19 290)" opacity="0.6" />
    </svg>
  );
}
