#!/usr/bin/env python3
"""
Points one browser-app page (public/web/<slug>/index.html) at a new build of the app and keeps everything else on it
(the #kj-bar, the language and price scripts, kj-limit.js).

    python3 scripts/web-update.py word-koja ~/apps/wordcraft/dist/web/index.html --icon ~/koja-brand/icons/wordcraft.svg

<dist index.html> is what `trunk build --release --public-url https://koja-web.46-224-238-203.sslip.io/<id>koja/` wrote
next to the hashed .js/.wasm; those files go to the server first (new names, the old ones stay, so the live page keeps
working until this page is deployed). The script also
  - links the Koja icon (public/web/<slug>/icon.png, drawn from koja-brand's icons/<id>.svg with --icon) instead of
    the icon the build links;
  - adds the phone rules once (#kj-phone): the canvas takes every touch, so a pinch or a double tap zooms the app
    and not the page (iOS ignores user-scalable=no), it starts below the bar, and sideways the bar is lower, so the
    app keeps the height.
"""
import re
import subprocess
import sys
from pathlib import Path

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


def main():
    args = sys.argv[1:]
    icon = None
    if "--icon" in args:
        i = args.index("--icon")
        icon = Path(args[i + 1]).expanduser()
        del args[i:i + 2]
    slug, dist = args[0], Path(args[1]).expanduser().read_text(encoding="utf-8")
    page_path = Path("public/web") / slug / "index.html"
    page = page_path.read_text(encoding="utf-8")

    js = re.search(r"import init, \* as bindings from '([^']+)'", dist).group(1)
    wasm = re.search(r"module_or_path: '([^']+)'", dist).group(1)
    preload = re.search(r'<link rel="modulepreload"[^>]*><link rel="preload"[^>]*>', dist).group(0)

    page, n1 = re.subn(r"(import init, \* as bindings from ')[^']+(')", lambda m: m.group(1) + js + m.group(2), page)
    page, n2 = re.subn(r"(module_or_path: ')[^']+(')", lambda m: m.group(1) + wasm + m.group(2), page)
    page, n3 = re.subn(r'<link rel="modulepreload"[^>]*><link rel="preload"[^>]*>', lambda m: preload, page)
    assert (n1, n2, n3) == (1, 1, 1), f"{page_path}: expected one import, wasm path and preload pair, got {(n1, n2, n3)}"

    if icon:
        subprocess.run(["resvg", "-w", "96", "-h", "96", str(icon), str(page_path.parent / "icon.png")], check=True)
    page = re.sub(r'\s*<link rel="icon"[^>]*>', "", page)
    page = page.replace("</title>", f'</title>\n  <link rel="icon" type="image/png" sizes="96x96" href="/web/{slug}/icon.png">', 1)

    page = re.sub(r'<style id="kj-phone">.*?</style>', "", page, flags=re.S)
    page = re.sub(r'\s*<script id="kj-kbd">.*?</script>', "", page, flags=re.S)
    page = page.replace("</head>", PHONE + "</head>", 1)

    page_path.write_text(page, encoding="utf-8")
    print(f"{page_path}: {js.rsplit('/', 1)[1]}, {wasm.rsplit('/', 1)[1]}")


if __name__ == "__main__":
    main()
