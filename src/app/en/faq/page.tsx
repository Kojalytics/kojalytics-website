import type { Metadata } from "next";
import FaqView from "@/views/FaqView";
import { alternates } from "@/lib/i18n";

export const metadata: Metadata = {
  title: "Koja Office FAQ: price, license, installation and all 14 apps",
  description: "All questions and answers about Koja Office: price, one-time purchase or subscription, license and devices, installing on Windows, privacy and the questions about each of the 14 apps.",
  alternates: alternates("en", "/fragen"),
};

export default function FaqPageEn() {
  return <FaqView lang="en" />;
}
