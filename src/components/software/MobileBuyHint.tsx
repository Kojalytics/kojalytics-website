"use client";

import { useRef, useState, useSyncExternalStore } from "react";
import dynamic from "next/dynamic";
import { Send, Smartphone } from "lucide-react";
import { useLang } from "@/lib/use-lang";

const SendLinkDialog = dynamic(() => import("./SendLinkDialog"), { ssr: false });

const T = {
  de: {
    hint: "Am Handy? Du kannst hier kaufen: Der Lizenzschlüssel kommt sofort per E-Mail, installiert wird später am Mac oder PC.",
    send: "Oder Link an meinen Computer senden",
  },
  en: {
    hint: "On your phone? You can buy right here: your license key arrives by email at once, you install later on your Mac or PC.",
    send: "Or send the link to my computer",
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
    <div className="mt-4 w-full max-w-xl text-left">
      <p className={`flex gap-2.5 text-[15px] leading-snug ${dark ? "text-white/80" : "text-muted"}`}>
        <Smartphone size={18} className={`mt-0.5 shrink-0 ${dark ? "text-[#b9b3ff]" : "text-accent"}`} aria-hidden />
        {t.hint}
      </p>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className={`hud mt-2 inline-flex min-h-11 items-center gap-2 pl-[28px] underline-offset-4 hover:underline ${dark ? "!text-white" : "text-foreground"}`}
      >
        <Send size={13} aria-hidden />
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
