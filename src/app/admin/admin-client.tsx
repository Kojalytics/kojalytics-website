"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { LogOut } from "lucide-react";

/**
 * The parts all admin pages share: the password (Vercel env ADMIN_PASSWORD), kept in this browser tab only, so one
 * sign-in covers /admin, /admin/bewertungen, /admin/preise and /admin/web; the sign-in form; the header with the page tabs.
 */
export const ADMIN_KEY = "kj-admin";
// Before the price panel the reviews page kept the password under its own key.
const OLD_KEY = "kj-reviews-admin";

export const field =
  "min-h-11 w-full border border-border-strong bg-white px-3 py-2 text-foreground placeholder:text-muted focus:border-foreground focus:outline-none";

export function savedPassword(): string {
  try {
    return sessionStorage.getItem(ADMIN_KEY) || sessionStorage.getItem(OLD_KEY) || "";
  } catch {
    return "";
  }
}

export function rememberPassword(pw: string | null) {
  try {
    if (pw) sessionStorage.setItem(ADMIN_KEY, pw);
    else sessionStorage.removeItem(ADMIN_KEY);
    sessionStorage.removeItem(OLD_KEY);
  } catch {}
}

/** fetch for an admin API route with the password; throws with the route's German message and the status. */
export async function adminFetch(path: string, method: string, password: string, body?: unknown) {
  const res = await fetch(path, {
    method,
    headers: { "Content-Type": "application/json", "x-admin-password": password },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data?.error || `Fehler ${res.status}`), { status: res.status, data });
  return data;
}

/**
 * Sign-in state for a page whose data comes from `path` (GET). `onData` gets the answer after every load.
 * A saved password from this tab signs in by itself.
 */
export function useAdmin<T>(path: string, onData: (data: T) => void) {
  const [password, setPassword] = useState("");
  const [authed, setAuthed] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    async (pw = password) => {
      setError("");
      try {
        onData((await adminFetch(path, "GET", pw)) as T);
        setAuthed(true);
        rememberPassword(pw);
      } catch (err) {
        setAuthed(false);
        setError((err as Error).message);
        if ((err as { status?: number }).status === 401) rememberPassword(null);
      }
    },
    [password, path, onData],
  );

  useEffect(() => {
    const saved = savedPassword();
    if (saved) {
      setPassword(saved);
      load(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const logout = () => {
    rememberPassword(null);
    setAuthed(false);
    setPassword("");
  };

  return { password, setPassword, authed, error, load, logout };
}

export function AdminLogin({
  title,
  password,
  setPassword,
  error,
  onSubmit,
}: {
  title: string;
  password: string;
  setPassword: (pw: string) => void;
  error: string;
  onSubmit: () => void;
}) {
  return (
    <main className="mx-auto max-w-md px-5 py-24">
      <p className="hud">Kojalytics · Admin</p>
      <h1 className="display mt-4 text-[1.8rem]">{title}</h1>
      <form
        className="mt-8 grid gap-3"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit();
        }}
      >
        <label htmlFor="pw" className="text-sm font-semibold">
          Admin-Passwort
        </label>
        <input id="pw" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
        {error && (
          <p className="border-l-2 border-red-700 pl-3 text-sm font-medium text-red-700" role="alert">
            {error}
          </p>
        )}
        <button type="submit" className="btn-primary">
          Anmelden
        </button>
      </form>
    </main>
  );
}

const TABS = [
  { href: "/admin", label: "Übersicht" },
  { href: "/admin/preise", label: "Preise" },
  { href: "/admin/bewertungen", label: "Bewertungen" },
  { href: "/admin/web", label: "Browser-Apps" },
];

/** Title, the tabs to the other admin pages and "Abmelden". */
export function AdminHeader({ title, active, onLogout, children }: { title: string; active: string; onLogout: () => void; children?: ReactNode }) {
  return (
    <div className="border-b border-border pb-6">
      <nav className="flex flex-wrap gap-2" aria-label="Admin">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} aria-current={t.href === active ? "page" : undefined} className={`tag !px-3 !py-2 ${t.href === active ? "!border-foreground !bg-foreground !text-white" : ""}`}>
            {t.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="hud">Kojalytics · Admin</p>
          <h1 className="display mt-3 text-[clamp(1.6rem,3vw,2.2rem)]">{title}</h1>
        </div>
        <div className="flex flex-wrap gap-3">
          {children}
          <button type="button" className="btn-secondary" onClick={onLogout}>
            <LogOut size={15} aria-hidden /> Abmelden
          </button>
        </div>
      </div>
    </div>
  );
}
