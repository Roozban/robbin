"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { RequireSession } from "@/components/auth/require-session";
import { accountFor } from "@/lib/demo-auth";
import { useDemoSession } from "@/lib/demo-session";

/**
 * Older links used /me for a separate profile.
 * The profile is the public researcher page, so this only forwards there.
 */
export function MePage() {
  return (
    <RequireSession>
      <Forward />
    </RequireSession>
  );
}

function Forward() {
  const session = useDemoSession();
  const router = useRouter();
  const account = accountFor(session);

  useEffect(() => {
    if (!account) return;
    router.replace(`/researchers/${account.researcherId}`);
  }, [account, router]);

  return null;
}
