"use client";

import { useSyncExternalStore } from "react";

import {
  readDemoSession,
  subscribeDemoSession,
  type DemoSession,
} from "@/lib/demo-auth";

function getServerSnapshot(): DemoSession | null {
  return null;
}

export function useDemoSession(): DemoSession | null {
  return useSyncExternalStore(subscribeDemoSession, readDemoSession, getServerSnapshot);
}
