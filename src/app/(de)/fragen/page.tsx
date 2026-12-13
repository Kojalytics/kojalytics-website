import type { Metadata } from "next";
import FaqView from "@/views/FaqView";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Häufige Fragen zu Koja Office: Preis, Lizenz, Installation und alle 14 Apps",
  description: "Alle Fragen und Antworten zu Koja Office: Preis, Einmalkauf oder Abo, Lizenz und Geräte, Installation unter Windows, Datenschutz und die Fragen zu jeder der 14 Apps.",
  alternates: alternates("de", "/fragen"),
};

export default function FaqPage() {
  return <FaqView lang="de" />;
}
