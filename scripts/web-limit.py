#!/usr/bin/env python3
"""
One-off patch (Dec 2026): every browser app page (public/web/<app>/index.html) loads /web/kj-limit.js, which counts the
five test minutes, shows the window afterwards and reports the visit (see that file and src/lib/web-limit.ts).
The pages come out of the app builds; if they are generated again, run this once more (it skips a page that has the
tag already).   python3 scripts/web-limit.py
"""
import glob, os, sys

failed = False
for path in sorted(glob.glob("public/web/*/index.html")):
    slug = os.path.basename(os.path.dirname(path))
    html = open(path, encoding="utf-8").read()
    if "/web/kj-limit.js" in html:
        print("has it ", path)
        continue
    if html.count("</body>") != 1:
        print("SKIPPED", path, ": expected one </body>")
        failed = True
        continue
    tag = f'  <script src="/web/kj-limit.js" data-app="{slug}" defer></script>\n'
    open(path, "w", encoding="utf-8").write(html.replace("</body>", tag + "</body>"))
    print("patched", path)
sys.exit(1 if failed else 0)
