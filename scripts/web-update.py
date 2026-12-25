#!/usr/bin/env python3
"""
Points one browser-app page (public/web/<slug>/index.html) at a new build of the app and keeps everything else on it
(the #kj-bar, the language and price scripts, kj-limit.js).

    python3 scripts/web-update.py word-koja ~/apps/wordcraft/dist/web/index.html --icon ~/koja-brand/icons/wordcraft.svg
    python3 scripts/web-update.py word-koja

Without <dist index.html> it only renews the page's own blocks below (#kj-phone, #kj-kbd, #kj-applang).

<dist index.html> is what `trunk build --release --public-url https://apps.kojalytics.com/<id>koja/` wrote
next to the hashed .js/.wasm; those files go online first, in the project koja-web-apps (add.mjs there; new names, the
old ones stay, so the live page keeps working until this page is deployed). The script also
  - links the Koja icon (public/web/<slug>/icon.png, drawn from koja-brand's icons/<id>.svg with --icon) instead of
    the icon the build links;
  - adds the phone rules once (#kj-phone): the canvas takes every touch, so a pinch or a double tap zooms the app
    and not the page (iOS ignores user-scalable=no), it starts below the bar, and sideways the bar is lower, so the
    app keeps the height;
  - gives the app the website's language (#kj-applang): the English pages link the apps with ?lang=en, and an app
    reads its interface language from the browser's languages when it starts, so the page puts that language first
    (with the browser's region: a German browser on the English pages is en-DE, English with A4 paper and metric
    units). Without ?lang the app follows the browser, as before.
"""
import re
import subprocess
import sys
from pathlib import Path

# Where the apps' .js/.wasm are served from (the Vercel project koja-web-apps).
APPS = "https://apps.kojalytics.com/"

PHONE = """<style id="kj-phone">
  /* Phones: every touch on the canvas goes to the app (pinch, double tap, drag); the page never pans or zooms. */
  html, body { overscroll-behavior: none; }
  body > canvas { touch-action: none; -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
  /* The bar's offset (top) only moves a positioned canvas: without this one the bar would cover the app's top. */
  body > canvas { position: absolute; left: 0; }
  /* Sideways a phone is about 375 pixels high: a lower bar leaves the app more of it. */
  @media (max-height: 500px) { :root { --kjbar: 36px; } #kj-bar { font-size: 13px; } }
  /* While the on-screen keyboard is up, the app gets only the screen above it (--kjvh, set below). */
  body > canvas { height: calc(var(--kjvh, 100%) - var(--kjbar)) !important; }
  /* Safari hides its address bar on its own: the app follows the visible height instead of leaving a strip below. */
  @supports (height: 100dvh) { body > canvas { height: calc(var(--kjvh, 100dvh) - var(--kjbar)) !important; } }
  /* The loading note keeps off the screen's edges. */
  [id$="_loading"] { box-sizing: border-box; padding: 0 24px; text-align: center; }
</style>
<script id="kj-kbd">
  // A phone's keyboard covers the page instead of making it smaller: give the app the part above it.
  (function () {
    var vv = window.visualViewport, root = document.documentElement;
    if (!vv) return;
    vv.addEventListener('resize', function () {
      if (vv.scale < 1.05 && innerHeight - vv.height > 120) root.style.setProperty('--kjvh', vv.height + 'px');
      else root.style.removeProperty('--kjvh');
    });
  })();
</script>"""


APPLANG = """<script id="kj-applang">
  // The website's language (?lang=en from the English pages) is the app's interface language: the app reads the
  // browser's languages when it starts (its module runs after this script), so that language goes first, with the
  // browser's region (de-DE becomes en-DE: English, A4). Without ?lang the app follows the browser.
  (function () {
    var m = /[?&]lang=([a-z]{2,3})(?:[&#]|$)/i.exec(location.search);
    if (!m) return;
    var want = m[1].toLowerCase(), langs = [].slice.call(navigator.languages || [navigator.language || '']);
    var primary = function (l) { return String(l).split(/[-_]/)[0].toLowerCase(); };
    if (primary(langs[0]) === want) return;
    var region = /^[a-z]{2,3}(?:[-_][a-z]{4})?[-_]([a-z]{2}|[0-9]{3})(?:[-_]|$)/i.exec(langs[0] || '');
    var tag = region ? want + '-' + region[1].toUpperCase() : want;
    var list = Object.freeze([tag].concat(langs.filter(function (l) { return primary(l) !== want; })));
    try {
      Object.defineProperty(Navigator.prototype, 'language', { configurable: true, get: function () { return tag; } });
      Object.defineProperty(Navigator.prototype, 'languages', { configurable: true, get: function () { return list; } });
    } catch (e) {}
  })();
  // The loading note in the language of the page (#kj-lang sets <html lang="en"> for English); the note for a start
  // that never comes is English in the HTML.
  document.addEventListener('DOMContentLoaded', function () {
    var box = document.querySelector('[id$="_loading"]');
    if (!box) return;
    var ps = box.querySelectorAll('p'), first = ps[0] || box, stalled = box.querySelector('[id$="_stalled"]');
    var name = (/Koja [A-Za-z]+/.exec(first.textContent) || ['Koja'])[0];
    if (document.documentElement.lang === 'en') {
      first.textContent = 'Loading ' + name + '\u2026 (a few seconds the first time)';
    } else if (stalled) {
      stalled.innerHTML = 'Das dauert länger als sonst. Startet ' + name + ' nicht, konnten seine Dateien nicht geladen werden '
        + 'oder gehören zu einer anderen Version dieser Seite. <a href="">Neu laden</a> versucht es noch einmal; die '
        + 'Browser-Konsole zeigt, was fehlgeschlagen ist.';
    }
  });
</script>"""


def main():
    args = sys.argv[1:]
    icon = None
    if "--icon" in args:
        i = args.index("--icon")
        icon = Path(args[i + 1]).expanduser()
        del args[i:i + 2]
    slug = args[0]
    page_path = Path("public/web") / slug / "index.html"
    page = page_path.read_text(encoding="utf-8")
    if len(args) > 1:
        page = point_at_build(page, page_path, Path(args[1]).expanduser().read_text(encoding="utf-8"))
    if icon:
        subprocess.run(["resvg", "-w", "96", "-h", "96", str(icon), str(page_path.parent / "icon.png")], check=True)
    page = re.sub(r'\s*<link rel="icon"[^>]*>', "", page)
    page = page.replace("</title>", f'</title>\n  <link rel="icon" type="image/png" sizes="96x96" href="/web/{slug}/icon.png">', 1)

    page = re.sub(r'<style id="kj-phone">.*?</style>', "", page, flags=re.S)
    page = re.sub(r'\s*<script id="kj-kbd">.*?</script>', "", page, flags=re.S)
    page = re.sub(r'\s*<script id="kj-applang">.*?</script>', "", page, flags=re.S)
    page = page.replace("</head>", PHONE + "\n" + APPLANG + "</head>", 1)

    page_path.write_text(page, encoding="utf-8")
    js = re.search(r"import init, \* as bindings from '[^']*/([^'/]+)'", page).group(1)
    wasm = re.search(r"module_or_path: '[^']*/([^'/]+)'", page).group(1)
    print(f"{page_path}: {js}, {wasm}")


def point_at_build(page, page_path, dist):
    js = re.search(r"import init, \* as bindings from '([^']+)'", dist).group(1)
    wasm = re.search(r"module_or_path: '([^']+)'", dist).group(1)
    for url in (js, wasm):
        assert url.startswith(APPS), f"{url}: build with --public-url {APPS}<id>koja/"
    preload = re.search(r'<link rel="modulepreload"[^>]*><link rel="preload"[^>]*>', dist).group(0)

    page, n1 = re.subn(r"(import init, \* as bindings from ')[^']+(')", lambda m: m.group(1) + js + m.group(2), page)
    page, n2 = re.subn(r"(module_or_path: ')[^']+(')", lambda m: m.group(1) + wasm + m.group(2), page)
    page, n3 = re.subn(r'<link rel="modulepreload"[^>]*><link rel="preload"[^>]*>', lambda m: preload, page)
    assert (n1, n2, n3) == (1, 1, 1), f"{page_path}: expected one import, wasm path and preload pair, got {(n1, n2, n3)}"
    return page


if __name__ == "__main__":
    main()
