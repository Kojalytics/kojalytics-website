# Daily Ratgeber article: rules

One German guide per day for kojalytics.com/ratgeber, aimed at one long-tail search query from `queue.json`.
Published automatically (owner decision, 28 Nov 2026): the article must be right the first time.

## Format
- One JSON file `src/content/ratgeber/<slug>.json` with exactly the fields of `Article` in `src/lib/ratgeber.ts`
  (slug, navTitle, h1, metaTitle ≤ 60 chars, metaDescription 140–160 chars, primaryKeyword, updated = today's ISO date,
  readingMinutes, intro[2], sections[5–8] with blocks of the `Block` types, faq[4–6], apps (slugs from src/lib/apps.ts),
  sources[3–8] with real URLs).
- Import it in `src/content/ratgeber/index.ts` and add it to `ARTICLE_FILES` (newest first, right after the imports' list start).
- Copy the tone and structure of the existing articles (read two of them first): "du", short sentences, a direct answer in
  the first paragraph, a comparison table, step-by-step lists, one `tip`, one `app` block for the matching Koja app.
- Primary keyword in h1, metaTitle, first sentence and one h2; related terms naturally, no keyword stuffing.

## Facts (most important)
- Every price and product claim about other companies is checked on the vendor's official page **today**; the source goes
  into `sources` and the table caption says "Stand: <date>". Prices in euros incl. VAT for Germany.
- Koja price: 49 € one-time, no subscription (owner decision, Dec 2026). Never write a monthly Koja price, "monatlich
  kündbar" or a link to /kuendigen, even if the task prompt or an older article still says so. All 14 apps, up to 3 devices (Mac or Windows PC), updates free. Testing is
  free in the browser at [Im Browser testen](/web) (11 of the 14 apps, no installation, no account; Koja Video, Koja Motion
  and Koja RAW are desktop only), then people buy directly; every purchase has a 14-day right of withdrawal. There is no
  download trial any more (owner decision, 13 Dec 2026): never write "3 Tage kostenlos testen". Link prices to
  [Preise](/preise). Never mention discount codes or offers.
- No "#1", "beste", "besser als Adobe/Microsoft", no claims of full compatibility: file formats open, "Layout und Umbrüche
  können abweichen". Name free alternatives honestly (macOS tools, LibreOffice, GIMP, etc.); Koja is one option.
- App names: always the website names from `src/lib/apps.ts` (`name`: "Koja Write", "Koja Tables", "Koja Present",
  "Koja PDF", "Koja Photo", "Koja Video", "Koja Audio", "Koja Layout", "Koja Interface", "Koja Vector", "Koja RAW",
  "Koja Motion", "Koja CAD"), never the names inside the apps ("WordKoja"). Compounds with hyphens: "Koja-Photo-Datei".
- After adding an article run `node scripts/og/pages.mjs` and commit the new `public/og/ratgeber/<slug>.jpg` (its share image).
- Feature claims about Koja apps only from `src/content/apps/<slug>.json` and the app pages. If unsure, leave it out.
- No invented quotes, reviews, statistics or test results.

## Publish
1. `npm run build` and `npm test` must pass; validate the JSON against the type (the build does).
2. Branch `ratgeber/<slug>`, commit "Ratgeber: <navTitle>", PR, squash-merge, wait for the Vercel deployment, check that
   https://www.kojalytics.com/ratgeber/<slug> returns 200 and shows the h1.
3. In `queue.json` set done=true and published=<date> for the entry (same PR).
4. If anything fails or a fact can't be verified: do not merge; leave the PR open and report why.
