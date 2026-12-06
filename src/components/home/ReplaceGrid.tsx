import Link from "next/link";
import { ArrowRight } from "lucide-react";
import AppIcon from "@/components/ui/app-icon";
import { href, type Lang } from "@/lib/i18n";
import { AppName } from "@/components/ui/app-name";

/** The Adobe / Microsoft program and the Koja app that takes its place (logos in public/brands, as in the ads). */
const SWAP: [logo: string, program: string, slug: string][] = [
  ["acrobat", "Adobe Acrobat", "pdf-koja"],
  ["ps", "Adobe Photoshop", "photo-koja"],
  ["ai", "Adobe Illustrator", "vector-koja"],
  ["id", "Adobe InDesign", "design-koja"],
  ["pr", "Adobe Premiere Pro", "film-koja"],
  ["ae", "Adobe After Effects", "effect-koja"],
  ["lr", "Adobe Lightroom", "light-koja"],
  ["au", "Adobe Audition", "sound-koja"],
  ["word", "Microsoft Word", "word-koja"],
  ["excel", "Microsoft Excel", "grid-koja"],
  ["ppt", "Microsoft PowerPoint", "deck-koja"],
];

export type SwapApp = { slug: string; name: string; word: string; kind: string };

/** Each Adobe / Microsoft program next to its Koja app; every row links to the app's page. */
export default function ReplaceGrid({ apps, lang }: { apps: SwapApp[]; lang: Lang }) {
  const bySlug = new Map(apps.map((a) => [a.slug, a]));
  const instead = lang === "de" ? "statt" : "instead of";
  return (
    <ul className="grid grid-cols-1 gap-px border border-border bg-border lg:grid-cols-2">
      {SWAP.map(([logo, program, slug]) => {
        const app = bySlug.get(slug);
        if (!app) return null;
        return (
          <li key={slug} className="min-w-0 bg-white">
            <Link
              href={href(lang, `/software/${slug}`)}
              prefetch={false}
              className="group flex items-center gap-2.5 px-3 py-4 transition-colors hover:bg-surface sm:px-5"
              title={`${app.name} ${instead} ${program}`}
            >
              <img src={`/brands/${logo}.svg`} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 shrink-0 object-contain" />
              <span className="min-w-0 flex-1 break-words text-[13.5px] leading-tight text-muted sm:text-[14px]">{program}</span>
              <ArrowRight size={18} className="shrink-0 text-accent transition-transform group-hover:translate-x-0.5" aria-hidden />
              <span className="flex min-w-0 flex-1 items-center gap-2.5">
                <AppIcon slug={slug} name={app.name} size={40} lang={lang} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-tight">
                    <AppName word={app.word} />
                  </span>
                  <span className="block hyphens-auto break-words text-[12.5px] leading-tight text-muted">{app.kind}</span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
