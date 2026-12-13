"use client";

import { MonitorPlay } from "lucide-react";
import { href } from "@/lib/i18n";
import { useLang } from "@/lib/use-lang";

const de = { label: "Kostenlos im Browser testen" };
const en: typeof de = { label: "Try it free in your browser" };

/**
 * "Kostenlos im Browser testen": opens the Koja apps in the browser (/web, or one app with `app`), free and without an
 * account. The rounded white button of the Koja Office hero (hh-try), next to the green buy button (BuyButton with
 * base="hh-buy"). On English pages it opens /en/web or /web/<slug>?lang=en.
 */
export default function WebTestButton({ app, className = "", label }: { app?: string; className?: string; label?: string }) {
  const lang = useLang();
  const t = lang === "de" ? de : en;
  return (
    <a href={href(lang, app ? `/web/${app}` : "/web")} className={`hh-try ${className}`}>
      <MonitorPlay size={18} strokeWidth={2} aria-hidden />
      {label ?? t.label}
    </a>
  );
}
