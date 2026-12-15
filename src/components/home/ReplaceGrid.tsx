import Link from "next/link";
import { Marked } from "@/components/home/BrandMark";
import { ArrowRight } from "lucide-react";
import AppIcon from "@/components/ui/app-icon";
import { href, type Lang } from "@/lib/i18n";
import { AppName } from "@/components/ui/app-name";

/**
 * The program each Koja app takes the place of (logos in public/brands, as in the ads), in the order of the list:
 * the site's app order (APPS), with Figma and AutoCAD last, after the Adobe programs (owner's choice).
 */
export const SWAP: [slug: string, logo: string, product: string, maker: string][] = [
  ["word-koja", "word", "Word", "Microsoft"],
  ["grid-koja", "excel", "Excel", "Microsoft"],
  ["deck-koja", "ppt", "PowerPoint", "Microsoft"],
  ["mail-koja", "outlook", "Outlook", "Microsoft"],
  ["pdf-koja", "acrobat", "Acrobat", "Adobe"],
  ["photo-koja", "ps", "Photoshop", "Adobe"],
  ["film-koja", "pr", "Premiere Pro", "Adobe"],
  ["sound-koja", "au", "Audition", "Adobe"],
  ["design-koja", "id", "InDesign", "Adobe"],
  ["vector-koja", "ai", "Illustrator", "Adobe"],
  ["light-koja", "lr", "Lightroom", "Adobe"],
  ["effect-koja", "ae", "After Effects", "Adobe"],
  ["fig-koja", "figma", "Figma", "Figma"],
  ["cad-koja", "autocad", "AutoCAD", "Autodesk"],
];

export type SwapApp = { slug: string; name: string; word: string; kind: string };

/**
 * Each program next to its Koja app; every row links to the app's page. Both sides are built alike (logo, name in bold,
 * a small line under it: the maker on the left, what the app does on the right) and get the same width.
 */
export default function ReplaceGrid({ apps, lang }: { apps: SwapApp[]; lang: Lang }) {
  const bySlug = new Map(apps.map((a) => [a.slug, a]));
  const rows = SWAP.filter(([slug]) => bySlug.has(slug));
  const instead = lang === "de" ? "statt" : "instead of";
  return (
    <ul className="grid grid-cols-1 gap-px border border-border bg-border lg:grid-cols-2">
      {rows.map(([slug, logo, product, maker]) => {
        const app = bySlug.get(slug)!;
        const program = product === maker ? product : `${maker} ${product}`;
        return (
          <li key={slug} className="min-w-0 bg-white">
            <Link
              href={href(lang, `/software/${slug}`)}
              prefetch={false}
              className="group grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 px-3 py-4 transition-[background-color,box-shadow] duration-150 hover:bg-[#f4f7fe] hover:shadow-[inset_0_0_0_1.5px_#2a66d8] focus-visible:bg-[#f4f7fe] focus-visible:shadow-[inset_0_0_0_2px_#2a66d8] focus-visible:outline-none active:bg-[#eaf0fd] sm:gap-3 sm:px-5"
              title={`${app.name} ${instead} ${program}`}
            >
              <span className="flex min-w-0 items-center gap-2.5">
                <img src={`/brands/${logo}.svg`} alt="" width={40} height={40} loading="lazy" className="h-10 w-10 shrink-0 object-contain" />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-tight text-[#3a3a40]">{product}</span>
                  {product !== maker && <span className="block text-[12.5px] leading-tight text-muted"><Marked>{maker}</Marked></span>}
                </span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-accent transition-transform duration-150 group-hover:translate-x-1" aria-hidden />
              <span className="flex min-w-0 items-center gap-2.5">
                <AppIcon slug={slug} name={app.name} size={40} lang={lang} />
                <span className="min-w-0">
                  <span className="block text-[15px] font-semibold leading-tight decoration-2 underline-offset-[3px] group-hover:text-accent group-hover:underline">
                    <AppName word={app.word} />
                  </span>
                  <span className="block hyphens-auto break-words text-[12.5px] leading-tight text-muted">{app.kind}</span>
                </span>
              </span>
            </Link>
          </li>
        );
      })}
      {/* An odd count leaves the last cell of the two-column grid empty: white, not the border colour */}
      {rows.length % 2 === 1 && <li aria-hidden className="hidden bg-white lg:block" />}
    </ul>
  );
}
