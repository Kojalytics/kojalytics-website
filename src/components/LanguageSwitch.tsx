"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { href, switchPath, type Lang } from "@/lib/i18n";

const NAMES: Record<Lang, { short: string; title: string }> = {
  de: { short: "DE", title: "Diese Seite auf Deutsch" },
  en: { short: "EN", title: "This page in English" },
};

/**
 * DE | EN in the footer: the same page in the other language. A page that exists in German only (the guides) links to
 * the other language's homepage instead.
 */
export default function LanguageSwitch({ lang, label }: { lang: Lang; label: string }) {
  const pathname = usePathname() ?? "/";
  return (
    <nav aria-label={label} className="flex items-center gap-3">
      <span className="hud">{label}</span>
      <ul className="flex border border-border-strong">
        {(["de", "en"] as Lang[]).map((to) => {
          const current = to === lang;
          const target = switchPath(pathname, to);
          return (
            <li key={to} className="border-l border-border-strong first:border-l-0">
              <Link
                href={current ? pathname : target === pathname ? href(to, "/") : target}
                hrefLang={to}
                lang={to}
                title={NAMES[to].title}
                aria-current={current ? "true" : undefined}
                className={`grid h-9 min-w-11 place-items-center px-3 font-mono text-[12px] font-medium tracking-[0.14em] transition-colors ${
                  current ? "bg-foreground text-white" : "text-muted hover:bg-foreground/5 hover:text-foreground"
                }`}
              >
                {NAMES[to].short}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
