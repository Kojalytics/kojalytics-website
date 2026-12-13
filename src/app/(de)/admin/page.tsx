import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

/** /admin: the way into the owner's pages. No data here; each page asks for the admin password (once per browser tab). */
export default function AdminHome() {
  const pages = [
    {
      href: "/admin/preise",
      title: "Preise",
      text: "Standardpreis und Aktionspreis für den Einmalkauf, in Euro und US-Dollar gleich. Mit Aktion zeigt die Seite den Streichpreis und oben rechts das Aktions-Element.",
    },
    {
      href: "/admin/bewertungen",
      title: "Bewertungen",
      text: "Neue Bewertungen freischalten, ausblenden, korrigieren, als verifizierten Kauf markieren, beantworten und importieren.",
    },
    {
      href: "/admin/web",
      title: "Browser-Apps",
      text: "Wie viele Nutzer die Apps im Browser testen, welche App, wie lange, und was sie nach den 20 Minuten tun: Testversion laden oder kaufen.",
    },
  ];
  return (
    <main className="mx-auto max-w-3xl px-5 py-16 md:px-10">
      <p className="hud">Kojalytics · Admin</p>
      <h1 className="display mt-3 text-[clamp(1.6rem,3vw,2.2rem)]">Was willst du ändern?</h1>
      <div className="mt-8 grid gap-px border border-border bg-border">
        {pages.map((p) => (
          <Link key={p.href} href={p.href} className="group flex items-start justify-between gap-6 bg-white p-6 hover:bg-surface">
            <span>
              <span className="display block text-[1.3rem]">{p.title}</span>
              <span className="mt-2 block text-[15px] leading-relaxed text-muted">{p.text}</span>
            </span>
            <ArrowRight size={18} className="mt-1 shrink-0" aria-hidden />
          </Link>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">Änderungen gelten sofort, ohne neues Deployment. Das Passwort steht in Vercel unter ADMIN_PASSWORD.</p>
    </main>
  );
}
