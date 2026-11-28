/**
 * Demo sign-in for the static preview.
 *
 * The two accounts are fictional fixture people. The password is shown on
 * the login page on purpose. Nothing here is authentication: the choice is
 * a JSON blob in localStorage on this origin, which is also what Yaakhté
 * reads before it opens. There is no server and no secret.
 */

export const DEMO_SESSION_KEY = "raabin.demo.session";
const SESSION_EVENT = "raabin-demo-session";

export type DemoRole = "researcher" | "reviewer";

export interface DemoAccount {
  username: string;
  password: string;
  role: DemoRole;
  /** Fictional profile in `researchers.ts`. */
  researcherId: string;
}

export const DEMO_ACCOUNTS: readonly DemoAccount[] = [
  {
    username: "daneshvar",
    password: "demo-researcher",
    role: "researcher",
    researcherId: "n-daneshvar",
  },
  {
    username: "nikfar",
    password: "demo-reviewer",
    role: "reviewer",
    researcherId: "b-nikfar",
  },
];

export interface DemoSession {
  username: string;
}

let cachedRaw: string | null = null;
let cachedSession: DemoSession | null = null;

function parse(raw: string | null): DemoSession | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as { username?: unknown };
    if (typeof value.username !== "string") return null;
    if (!DEMO_ACCOUNTS.some((account) => account.username === value.username)) {
      return null;
    }
    return { username: value.username };
  } catch {
    return null;
  }
}

export function readDemoSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(DEMO_SESSION_KEY);
  } catch {
    return null;
  }
  if (raw === cachedRaw) return cachedSession;
  cachedRaw = raw;
  cachedSession = parse(raw);
  return cachedSession;
}

export function accountFor(session: DemoSession | null): DemoAccount | undefined {
  if (!session) return undefined;
  return DEMO_ACCOUNTS.find((account) => account.username === session.username);
}

export function signInDemo(username: string, password: string): DemoSession | null {
  const account = DEMO_ACCOUNTS.find(
    (item) => item.username === username && item.password === password,
  );
  if (!account) return null;
  const session = { username: account.username };
  cachedSession = session;
  cachedRaw = JSON.stringify(session);
  try {
    window.localStorage.setItem(DEMO_SESSION_KEY, cachedRaw);
  } catch {
    // The visit can continue; a reload will ask again.
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
  return session;
}

export function signOutDemo(): void {
  cachedSession = null;
  cachedRaw = null;
  try {
    window.localStorage.removeItem(DEMO_SESSION_KEY);
  } catch {
    // Already gone.
  }
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function subscribeDemoSession(onStoreChange: () => void): () => void {
  const onStorage = () => {
    cachedRaw = null;
    onStoreChange();
  };
  window.addEventListener(SESSION_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(SESSION_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

/** A same-site path. Rejects protocol-relative and absolute URLs. */
export function safeNext(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return null;
  }
  if (value.includes("://")) return null;
  return value;
}

export function pagesBasePath(): string {
  return (process.env.NEXT_PUBLIC_BASE_PATH ?? "").trim().replace(/\/$/, "");
}

/** Yaakhté lives beside Raabin, so Next's router must not prefix it again. */
export function isYakhtePath(path: string): boolean {
  const yakhte = `${pagesBasePath()}/yakhte`;
  return path === yakhte || path.startsWith(`${yakhte}/`) || path.startsWith(`${yakhte}?`);
}
