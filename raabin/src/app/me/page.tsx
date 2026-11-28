import type { Metadata } from "next";

import { MePage } from "@/components/me/me-page";
import { en } from "@/lib/strings";

export const metadata: Metadata = {
  title: en.me.title,
  description: en.me.browserNote,
};

export default function Page() {
  return <MePage />;
}
