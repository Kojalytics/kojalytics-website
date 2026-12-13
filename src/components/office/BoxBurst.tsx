import type { ReactNode } from "react";
import BurstSwitch from "./BurstSwitch";
import "./box-burst.css";
import { AppName } from "@/components/ui/app-name";

/** The marks that fly into the box, in the order they stand around it (files in public/brands; "ms" is drawn). */
const MARKS = ["cc", "word", "ps", "excel", "ai", "ppt", "pr", "ms"] as const;

/**
 * The show around the Koja Office box on the homepage: the marks of the programs it replaces circle the box slowly
 * enough to be recognised (upright) and are then pulled into it, a flash, and the 14 Koja app icons burst out and keep
 * orbiting the box, behind it at the top of their path and in front of it at the bottom. Styles and timing:
 * ./box-burst.css.
 *
 * The orbiting icons are links to their app pages. With a mouse the orbit stops while the pointer is on an icon and
 * the app's name shows; a click opens the app page. On touch screens the first tap stops the orbit and shows the name,
 * a second tap on the same icon opens the page, a tap elsewhere lets the orbit run on (BurstSwitch).
 *
 * It starts the first time the box is on screen (on phones the box sits below the first screen) and the orbit pauses
 * whenever the box is out of sight. Everything is CSS on transform and opacity. This is a server component: the markup
 * costs no hydration; the only script is <BurstSwitch />, which sets two classes. The icons are the small pictures the
 * page shows further down anyway (same address as there, so they load once). Reduced motion: none of it, the box as
 * before. The children (the box) stay draggable; the show lets every pointer through.
 */
export default function BoxBurst({
  apps,
  width,
  children,
}: {
  apps: { slug: string; name: string; word: string; href: string }[];
  width: string;
  children: ReactNode;
}) {
  // The same ring twice: the upper half of the path is drawn behind the box, the lower half in front of it.
  const ring = (half: "back" | "front") => (
    <div className={`bb-layer bb-${half}`}>
      {apps.map((app, i) => (
        <span key={app.slug} className="bb-orb" style={{ ["--p" as string]: i / apps.length }}>
          <span className="bb-y">
            <a className="bb-app" href={app.href} tabIndex={-1} draggable={false}>
              {/* eslint-disable-next-line @next/next/no-img-element -- the optimiser's 96px file, as the app grid loads it */}
              <img src={`/_next/image?url=${encodeURIComponent(`/apps/${app.slug}/icon.webp`)}&w=96&q=75`} alt="" width={48} height={48} loading="lazy" decoding="async" draggable={false} />
              <span className="bb-name">
                <AppName word={app.word} />
              </span>
            </a>
          </span>
        </span>
      ))}
    </div>
  );

  return (
    <div className="bb" style={{ ["--w" as string]: width }}>
      <BurstSwitch />
      <div aria-hidden>{ring("back")}</div>
      <div className="bb-box">{children}</div>
      <div aria-hidden>
        {ring("front")}
        <i className="bb-flash" />
        <i className="bb-shock" />
        {MARKS.map((m, i) => (
          <span key={m} className="bb-mark" style={{ ["--a" as string]: `${(360 / MARKS.length) * i}deg`, ["--n" as string]: i }}>
            {m === "ms" ? (
              <span className="bb-ms">
                <i style={{ background: "#F25022" }} />
                <i style={{ background: "#7FBA00" }} />
                <i style={{ background: "#00A4EF" }} />
                <i style={{ background: "#FFB900" }} />
              </span>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element -- small SVG marks at a fixed size
              <img src={`/brands/${m}.svg`} alt="" width={40} height={40} loading="lazy" decoding="async" draggable={false} />
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
