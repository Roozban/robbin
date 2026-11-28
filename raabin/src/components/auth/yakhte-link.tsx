"use client";

import { useRouter } from "next/navigation";

import { useDemoSession } from "@/lib/demo-session";
import { yakhteHref } from "@/lib/site-paths";

/** Guests go to login first. The return path is the deployed Yaakhté URL. */
export function YakhteLink({
  className,
  children,
  query,
}: {
  className?: string;
  children: React.ReactNode;
  query?: string;
}) {
  const session = useDemoSession();
  const router = useRouter();
  const href = yakhteHref(query);

  return (
    <a
      href={href}
      className={className}
      onClick={(event) => {
        if (session) return;
        event.preventDefault();
        router.push(`/login?next=${encodeURIComponent(href)}`);
      }}
    >
      {children}
    </a>
  );
}
