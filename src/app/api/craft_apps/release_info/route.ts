import { NextResponse } from 'next/server';

/**
 * GET → the release feed of the Kojalytics Launcher (read by craft-launcher/crates/core/src/feed.rs).
 *
 * The launcher asks here first and only goes to GitHub for apps this feed doesn't vouch for, so
 * customers don't run into GitHub's limit of 60 requests an hour. We ask GitHub instead, each time
 * the CDN's copy of this answer runs out: every 5 minutes with GITHUB_TOKEN (read-only, public
 * repos), every 30 minutes without.
 *
 * A Mac asks with `?platform=macos`. Each app's macOS build is published as a GitHub pre-release
 * right after it is built (free); its Windows build follows only once the owner approves the paid
 * signature (koja-brand: kojalytics-ask.yml, kojalytics-approve.yml), which makes it the latest
 * release. So a Mac gets the newest release that has a DMG, everyone else GitHub's latest release.
 */

// Built per request, never at build time (a GitHub hiccup can't fail a deploy). Only the CDN keeps
// our answer: Next's fetch cache stopped refreshing it (2026-11-10 it still served 2026-11-09 18:22),
// so a new release never reached the launcher.
export const dynamic = 'force-dynamic';

const TOKEN = process.env.GITHUB_TOKEN?.trim();
// Without a token: 15 repos every 30 minutes stay below the 60 an hour.
const CDN_SECONDS = TOKEN ? 300 : 1800;

// Ids and repos as in the launcher's catalog (crates/core/src/catalog.rs), plus the launcher itself.
const APPS = [
  { id: 'photocraft', name: 'PhotoKoja', repo: 'Kojalytics/photocraft' },
  { id: 'vectorcraft', name: 'VectorKoja', repo: 'Kojalytics/vectorcraft' },
  { id: 'filmcraft', name: 'FilmKoja', repo: 'Kojalytics/filmcraft' },
  { id: 'lightcraft', name: 'LightKoja', repo: 'Kojalytics/lightcraft' },
  { id: 'pdfcraft', name: 'PdfKoja', repo: 'Kojalytics/pdfcraft' },
  { id: 'effectcraft', name: 'EffectKoja', repo: 'Kojalytics/effectcraft' },
  { id: 'designcraft', name: 'DesignKoja', repo: 'Kojalytics/designcraft' },
  { id: 'wordcraft', name: 'WordKoja', repo: 'Kojalytics/wordcraft' },
  { id: 'deckcraft', name: 'DeckKoja', repo: 'Kojalytics/deckcraft' },
  { id: 'mailcraft', name: 'Koja Mail', repo: 'Kojalytics/mailcraft' },
  { id: 'gridcraft', name: 'GridKoja', repo: 'Kojalytics/gridcraft' },
  { id: 'cadcraft', name: 'CADKoja', repo: 'Kojalytics/cadcraft' },
  { id: 'soundcraft', name: 'SoundKoja', repo: 'Kojalytics/soundcraft' },
  { id: 'figcraft', name: 'FigKoja', repo: 'Kojalytics/figcraft' },
  { id: 'artcraft-launcher', name: 'Kojalytics Launcher', repo: 'Kojalytics/craft-launcher' },
];

type GitHubRelease = {
  draft?: boolean;
  tag_name: string;
  name: string | null;
  published_at: string | null;
  html_url: string;
  prerelease: boolean;
  body: string | null;
  assets: { name: string; size: number; browser_download_url: string; digest?: string | null }[];
};

/** `2026-11-08T10:40:12Z`: the format the launcher parses, and sortable as text. */
function rfc3339(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

/** The newest published release with a macOS DMG, pre-release or not; null when there is none. */
function newestForMac(list: GitHubRelease[]): GitHubRelease | null {
  const mac = list.filter((r) => !r.draft && r.published_at && r.assets.some((a) => a.name.endsWith('-macos-universal.dmg')));
  mac.sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''));
  return mac[0] ?? null;
}

async function appEntry(app: (typeof APPS)[number], mac: boolean) {
  const entry = { name: app.name, repo: app.repo };
  // The launcher's own releases keep one channel: it updates itself only from a latest release.
  const forMac = mac && app.id !== 'artcraft-launcher';
  try {
    // The latest stable release, as the launcher itself asks for it; a Mac looks at the newest few.
    const res = await fetch(`https://api.github.com/repos/${app.repo}/releases${forMac ? '?per_page=10' : '/latest'}`, {
      headers: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(TOKEN ? { Authorization: `Bearer ${TOKEN}` } : {}),
      },
      cache: 'no-store',
    });
    // GitHub's own timestamp: how old the data really is. After a day without a fresh answer the
    // launcher stops trusting the entry and asks GitHub itself.
    const fetchedAt = rfc3339(new Date(res.headers.get('date') ?? Date.now()));
    if (res.status === 404) {
      return { ...entry, latest_release: null, app_last_fetched: fetchedAt };
    }
    if (!res.ok) throw new Error(`GitHub answered HTTP ${res.status}`);
    const r = forMac ? newestForMac(await res.json()) : ((await res.json()) as GitHubRelease);
    if (!r) {
      return { ...entry, latest_release: null, app_last_fetched: fetchedAt };
    }
    return {
      ...entry,
      latest_release: {
        tag: r.tag_name,
        name: r.name ?? '',
        published_at: r.published_at,
        html_url: r.html_url,
        // A Mac's pre-release is the release for Macs (it waits only for Windows' signature).
        prerelease: forMac ? false : r.prerelease,
        notes_markdown: r.body ?? '',
        assets: r.assets.map((a) => ({
          name: a.name,
          size_bytes: a.size,
          download_url: a.browser_download_url,
          // Without GitHub's checksum the launcher checks the download against SHA256SUMS.txt.
          sha256: a.digest?.startsWith('sha256:') ? a.digest.slice('sha256:'.length) : null,
        })),
      },
      app_last_fetched: fetchedAt,
    };
  } catch (error) {
    console.error(`release_info: ${app.repo}:`, error);
    // Never fetched: the launcher asks GitHub about this app.
    return { ...entry, latest_release: null, app_last_fetched: null };
  }
}

export async function GET(request: Request) {
  const mac = new URL(request.url).searchParams.get('platform') === 'macos';
  const entries = await Promise.all(APPS.map((app) => appEntry(app, mac)));
  const fetched = entries.flatMap((e) => (e.app_last_fetched ? [e.app_last_fetched] : [])).sort();
  return NextResponse.json(
    {
      success: true,
      release_info: {
        apps: Object.fromEntries(APPS.map((app, i) => [app.id, entries[i]])),
        // When the least recently fetched app was fetched.
        last_fetched: fetched[0] ?? null,
      },
      app_renames: [],
      repo_renames: [],
      important_notices: { announcements: [], alerts: [] },
    },
    { headers: { 'Cache-Control': `public, max-age=0, s-maxage=${CDN_SECONDS}, stale-while-revalidate=86400` } },
  );
}
