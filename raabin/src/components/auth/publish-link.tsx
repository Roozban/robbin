"use client";

import Link from "next/link";

import { useDemoSession } from "@/lib/demo-session";

/** Signed-in people go to the wizard. Guests sign in and come back to it. */
export function PublishLink({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const session = useDemoSession();
  const href = session ? "/me/publish" : "/login?next=%2Fme%2Fpublish";
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
