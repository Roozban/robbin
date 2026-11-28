"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

import { useDemoSession } from "@/lib/demo-session";

/**
 * Detail pages are not for guests. Listings stay open.
 * Until the stored session is known, render nothing so the page does not flash.
 */
export function RequireSession({ children }: { children: React.ReactNode }) {
  const session = useDemoSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (session) return;
    const next = encodeURIComponent(pathname);
    router.replace(`/login?next=${next}`);
  }, [session, pathname, router]);

  if (!session) return null;
  return children;
}
