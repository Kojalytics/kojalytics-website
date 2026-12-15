"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Send, Smartphone } from "lucide-react";
import { useLang } from "@/lib/use-lang";
import { Marked } from "@/components/home/BrandMark";

const SendLinkDialog = dynamic(() => import("./SendLinkDialog"), { ssr: false });

const T = {
  de: {
    title: "Am Handy? Du kannst direkt hier kaufen.",
    hint: "Der Lizenzschlüssel kommt sofort per E-Mail, installiert wird später am Mac oder PC.",
    send: "Link an meinen Computer senden",
  },
  en: {
    title: "On your phone? You can buy right here.",
    hint: "Your license key arrives by email at once; you install later on your Mac or PC.",
    send: "Send the link to my computer",
  },
};

const subscribe = () => () => {};
// Phones and tablets (iPads call themselves "Macintosh" but have a touch screen); the server renders nothing.
const onPhone = () => !/Windows NT/.test(navigator.userAgent) && !(/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints < 2);

/** Under the hero buttons on phones and tablets: buying works there, installing happens on the computer. */
export default function MobileBuyHint({ source, dark = false }: { source: string; dark?: boolean }) {
  const lang = useLang();
  const t = T[lang];
  const phone = useSyncExternalStore(subscribe, onPhone, () => false);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  if (!phone) return null;
  return (
    <div className={`mt-5 w-full max-w-xl border p-4 text-left ${dark ? "border-white/15 bg-white/[0.05]" : "border-border bg-surface"}`}>
      <div className="flex gap-3">
        <span
          aria-hidden
          className={`grid h-9 w-9 shrink-0 place-items-center ${dark ? "bg-white/10 text-[#b9b3ff]" : "bg-accent/10 text-accent"}`}
        >
          <Smartphone size={18} />
        </span>
        <div className="min-w-0">
          <p className={`text-[15px] font-semibold leading-snug ${dark ? "text-white" : "text-foreground"}`}>{t.title}</p>
          <p className={`mt-1 text-[14px] leading-snug ${dark ? "text-white/70" : "text-muted"}`}><Marked>{t.hint}</Marked></p>
        </div>
      </div>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`mt-3.5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border text-[14px] font-semibold transition-colors ${
          dark ? "border-white/30 text-white hover:bg-white/10" : "border-foreground text-foreground hover:bg-foreground hover:text-white"
        }`}
      >
        <Send size={14} aria-hidden />
        {t.send}
      </button>
      {open && (
        <SendLinkDialog
          source={source}
          onClose={() => {
            setOpen(false);
            triggerRef.current?.focus();
          }}
        />
      )}
    </div>
  );
}
