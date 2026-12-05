#!/usr/bin/env python3
"""
One-off patch (Dec 2026) for the bar on top of the browser apps (public/web/<app>/index.html, the #kj-bar block).
On phones the bar now says that the app works best on a computer, and the buy button is shorter so both fit in one row.
The pages come out of the app builds; if they are generated again, run this once more (it refuses a page it already patched
or doesn't recognise).   python3 scripts/web-bar.py
"""
import glob, sys

MONITOR = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="13" rx="1"/><path d="M8 21h8M12 17v4"/></svg>'
BUY_DE = '<span class=\\"kj-w\\">Jetzt kaufen &middot;</span><span class=\\"kj-n\\">Kaufen &middot;</span>'
BUY_EN = '<span class=\\"kj-w\\">Buy now &middot;</span><span class=\\"kj-n\\">Buy &middot;</span>'

EDITS = [
    # Styles: the note and the short labels exist only on phones; wide-only parts (.kj-w) disappear there.
    ('''  @media (max-width: 760px) { #kj-bar .kj-msg { display: none; } #kj-bar .kj-buy { margin-left: auto; } }''',
     '''  #kj-bar .kj-note, #kj-bar .kj-n { display: none; }
  #kj-bar .kj-note { flex: 1; min-width: 0; align-items: center; justify-content: center; gap: 6px; font-size: 12px; color: #d9d6ff; }
  #kj-bar .kj-note span { overflow: hidden; text-overflow: ellipsis; }
  #kj-bar .kj-note svg { flex: none; }
  /* Phones, upright or sideways: "best on a computer" takes the place of the sentence in the middle. */
  @media (max-width: 760px), (max-height: 500px) { #kj-bar .kj-msg { display: none; } #kj-bar .kj-note { display: flex; } }
  /* Narrow screens: short labels and a short buy button, so everything fits in the one 44px row. */
  @media (max-width: 760px) {
    #kj-bar { gap: 10px; padding-left: 12px; font-size: 13px; }
    #kj-bar .kj-w { display: none; }
    #kj-bar .kj-n { display: inline; }
    #kj-bar .kj-buy { gap: 5px; padding: 0 12px; }
  }'''),
    ('''&larr; Alle Apps</a><span class="kj-msg">''', '''&larr; <span class="kj-w">Alle </span>Apps</a><span class="kj-msg">'''),
    ('''</span><a class="kj-buy" rel="nofollow" href="/api/license/checkout?lang=de">Jetzt kaufen &middot; 49 €</a></div>''',
     '''</span><span class="kj-note">''' + MONITOR + '''<span>Am besten am Computer</span></span><a class="kj-buy" rel="nofollow" href="/api/license/checkout?lang=de">''' + BUY_DE.replace('\\"', '"') + ''' 49 €</a></div>'''),
    # kj-lang: the same labels, and the English note.
    ('''if(!en){k.innerHTML="Jetzt kaufen &middot; "+p;return}''', '''if(!en){k.innerHTML="''' + BUY_DE + ''' "+p;return}'''),
    ('''.innerHTML="&larr; All apps";''', '''.innerHTML="&larr; <span class=\\"kj-w\\">All apps</span><span class=\\"kj-n\\">Apps</span>";b.querySelector(".kj-note span").innerHTML="Best on a computer";'''),
    ('''k.innerHTML="Buy now &middot; "+p})()</script>''', '''k.innerHTML="''' + BUY_EN + ''' "+p})()</script>'''),
    # kj-price: on phones only the price that is charged (no struck price, no badge).
    ('''var p=c.sale?"<s style=\\"opacity:.6\\">"+f(c.regular)+"</s> "+f(c.sale)+" <b style=\\"background:#ffd84d;color:#0e0e10;padding:1px 4px\\">&minus;"''',
     '''var p=c.sale?"<s class=\\"kj-w\\" style=\\"opacity:.6\\">"+f(c.regular)+"</s> <span>"+f(c.sale)+"</span> <b class=\\"kj-w\\" style=\\"background:#ffd84d;color:#0e0e10;padding:1px 4px\\">&minus;"'''),
    ('''k.innerHTML=(en?"Buy now":"Jetzt kaufen")+" &middot; "+p})''', '''k.innerHTML=(en?"''' + BUY_EN + '''":"''' + BUY_DE + '''")+" "+p})'''),
]

failed = False
for path in sorted(glob.glob("public/web/*/index.html")):
    s = open(path, encoding="utf-8").read()
    counts = [s.count(old) for old, _ in EDITS]
    if counts != [1] * len(EDITS):
        print(f"SKIPPED {path}: expected each passage once, found {counts}")
        failed = True
        continue
    for old, new in EDITS:
        s = s.replace(old, new)
    open(path, "w", encoding="utf-8").write(s)
    print("patched", path)
sys.exit(1 if failed else 0)
