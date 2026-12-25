/**
 * Koja apps with a browser version at /web/<slug>. The page is public/web/<slug>/index.html (rewritten from
 * /web/<slug> in next.config.ts); its WebAssembly files come from https://apps.kojalytics.com, a
 * Vercel project of its own (koja-web-apps), so a deployment of this site does not store them again.
 * FilmKoja, EffectKoja and LightKoja are missing: their web builds need same-origin workers.
 */
export const WEB_APPS = [
  "word-koja",
  "grid-koja",
  "deck-koja",
  "mail-koja",
  "pdf-koja",
  "photo-koja",
  "vector-koja",
  "design-koja",
  "fig-koja",
  "sound-koja",
  "cad-koja",
];

/** Where the apps' WebAssembly files are served from. */
export const WEB_APPS_ORIGIN = "https://apps.kojalytics.com";

export const hasWebApp = (slug: string) => WEB_APPS.includes(slug);
