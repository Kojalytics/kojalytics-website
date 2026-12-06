#!/usr/bin/env python3
"""
One-off patch (Dec 2026): the pages around the browser apps (public/web/<app>/index.html: tab title, the #kj-bar sentence,
the loading line) use the website names ("Koja Write"), like the rest of the site. The apps themselves keep their names.
The pages come out of the app builds; if they are generated again, run this once more.   python3 scripts/web-names.py
"""
import glob

NAMES = {
    "WordKoja": "Koja Write", "GridKoja": "Koja Tables", "DeckKoja": "Koja Present", "PdfKoja": "Koja PDF",
    "PhotoKoja": "Koja Photo", "FilmKoja": "Koja Video", "SoundKoja": "Koja Audio", "DesignKoja": "Koja Layout",
    "FigKoja": "Koja Interface", "VectorKoja": "Koja Vector", "LightKoja": "Koja RAW", "EffectKoja": "Koja Motion",
    "CADKoja": "Koja CAD",
}

for path in sorted(glob.glob("public/web/*/index.html")):
    html = open(path, encoding="utf-8").read()
    n = 0
    for old, new in NAMES.items():
        n += html.count(old)
        html = html.replace(old, new)
    open(path, "w", encoding="utf-8").write(html)
    print(f"{path}: {n} names")
