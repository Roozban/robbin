"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * On the GitHub Pages build, Yaakhté shares an origin with Raabin, so the
 * demo session written at `/robbin/login` is visible here. Local `next dev`
 * has no base path and no Raabin beside it, so the gate stays open.
 */
const SESSION_KEY = "raabin.demo.session";

type Gate = "wait" | "open" | "redirect";

function subscribe(): () => void {
  return () => {};
}

function serverGate(): Gate {
  return "wait";
}

function clientGate(): Gate {
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/$/, "");
  if (!base.endsWith("/yakhte")) return "open";
  try {
    return window.localStorage.getItem(SESSION_KEY) ? "open" : "redirect";
  } catch {
    return "redirect";
  }
}

export function DemoSessionGate({ children }: { children: React.ReactNode }) {
  const gate = useSyncExternalStore(subscribe, clientGate, serverGate);

  useEffect(() => {
    if (gate !== "redirect") return;
    const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/$/, "");
    const login = `${base.slice(0, -"/yakhte".length)}/login`;
    const next = window.location.pathname + window.location.search;
    window.location.replace(`${login}?next=${encodeURIComponent(next)}`);
  }, [gate]);

  if (gate !== "open") {
    return (
      <div className="flex flex-1 flex-col gap-3 p-6" aria-hidden="true">
        <div className="bg-muted h-8 w-40 animate-pulse rounded-lg" />
        <div className="bg-muted min-h-48 flex-1 animate-pulse rounded-xl" />
      </div>
    );
  }
  return children;
}
