import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginPage } from "@/components/auth/login-page";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.auth.loginTitle,
  description: en.auth.demoNote,
};

export default function Page() {
  return (
    <Suspense>
      <LoginPage />
    </Suspense>
  );
}
