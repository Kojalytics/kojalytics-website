/*
 * The browser apps are a twenty-minute test (owner decision, Dec 2026; the rules are in src/lib/web-limit.ts).
 * Loaded by every public/web/<app>/index.html as <script src="/web/kj-limit.js" data-app="<slug>" defer>
 * (scripts/web-limit.py adds the tag). This file
 *   - counts the seconds an app is really in use (loaded and its tab visible), for all apps together, in this
 *     browser's localStorage, and shows the time left in the bar from the first second;
 *   - says so a minute before the end, so nobody loses a file;
 *   - locks the page when the time is used up and shows a window with the purchase first and, below it and smaller,
 *     the free 3-day trial on the computer for people who aren't ready to buy yet (owner decision 16 Dec 2026: buy or
 *     test in the browser first, the trial only as the fallback). The window asks /api/web/offer for the one-time offer (once per browser, signed
 *     cookie, 15 minutes); what it shows about the offer is what the server enforces;
 *   - reports start, leave, limit and the clicks to /api/web/event (no identifier is stored for that).
 * Plain script, no build step: keep it ES5.
 */
(function () {
  "use strict";
  var me = document.currentScript;
  var app = me && me.getAttribute("data-app");
  if (!app) return;
  // Test copies (Vercel preview deployments, a local server) have no limit, so the apps can be tried
  // on a phone for as long as it takes. The live site keeps it.
  if (/\.vercel\.app$|^localhost$|^127\.0\.0\.1$/.test(location.hostname)) return;

  var LIMIT = 1200; // seconds; the same number as WEB_LIMIT_SECONDS in src/lib/web-limit.ts
  var WARN = 60;
  var KEY = "kj-web-used";
  var en = document.documentElement.lang === "en";
  var lang = en ? "en" : "de";

  var T = en
    ? {
        left: "Test: ",
        leftTitle: "Time left in the browser test",
        warn: "<b>1 minute left</b> in the browser test. Save your file now.",
        hud: "Browser test finished",
        title: "Your 20 minutes in the browser are up.",
        intro: "Like it? Buy all 14 apps once and carry on on your computer: faster, offline, no subscription.",
        trialHud: "Not sure yet?",
        trialTitle: "Try it free on your computer for 3 days",
        trialText: "All 14 apps on your Mac or Windows PC. No account, no payment details.",
        mac: "Download free for Mac",
        win: "Download free for Windows",
        otherMac: "Download for Mac instead",
        otherWin: "Download for Windows instead",
        started: "The download has started. Open the file and install the Kojalytics Launcher.",
        mailLabel: "Your email address",
        mailText: "Apps can't be installed on a phone. Send the download link to yourself and open it on your computer.",
        mailButton: "Send the link to my computer",
        mailSent: "Sent. Open the email on your computer.",
        mailFail: "That didn't work. Please try again.",
        offerHud: "One-time offer",
        now: "Only now",
        offerText: function (time) {
          return "All 14 apps, pay once, no subscription. You get this offer once: it ends in <b class=\"kjl-count\">" + time + "</b> or when you decline it.";
        },
        buyOffer: function (p) { return "Buy now for " + p; },
        decline: "No thanks, decline the offer",
        buyHud: "One-time purchase",
        buyText: "All 14 apps for Mac and Windows. Pay once, no subscription.",
        buy: function (p) { return "Buy now · " + p; },
        back: "← Back to all apps",
        backHref: "/en/web"
      }
    : {
        left: "Test: ",
        leftTitle: "Restzeit im Browser-Test",
        warn: "<b>Noch 1 Minute</b> im Browser-Test. Speichere jetzt deine Datei.",
        hud: "Browser-Test beendet",
        title: "Deine 20 Minuten im Browser sind um.",
        intro: "Gefällt es dir? Kauf alle 14 Apps einmal und arbeite auf deinem Computer weiter: schneller, offline, ohne Abo.",
        trialHud: "Noch nicht sicher?",
        trialTitle: "3 Tage kostenlos auf deinem Computer testen",
        trialText: "Alle 14 Apps auf deinem Mac oder Windows-PC. Ohne Konto, ohne Zahlungsdaten.",
        mac: "Kostenlos für Mac laden",
        win: "Kostenlos für Windows laden",
        otherMac: "Stattdessen für Mac laden",
        otherWin: "Stattdessen für Windows laden",
        started: "Der Download läuft. Öffne die Datei und installiere den Kojalytics Launcher.",
        mailLabel: "Deine E-Mail-Adresse",
        mailText: "Am Handy lassen sich die Apps nicht installieren. Schick dir den Download-Link und öffne ihn am Computer.",
        mailButton: "Link an meinen Computer senden",
        mailSent: "Gesendet. Öffne die E-Mail an deinem Computer.",
        mailFail: "Das hat nicht geklappt. Bitte versuche es erneut.",
        offerHud: "Einmal-Angebot",
        now: "Nur jetzt",
        offerText: function (time) {
          return "Alle 14 Apps, einmal zahlen, kein Abo. Dieses Angebot bekommst du nur einmal: Es endet in <b class=\"kjl-count\">" + time + "</b> oder wenn du es ablehnst.";
        },
        buyOffer: function (p) { return "Jetzt für " + p + " kaufen"; },
        decline: "Nein danke, Angebot ablehnen",
        buyHud: "Einmalkauf",
        buyText: "Alle 14 Apps für Mac und Windows. Einmal zahlen, kein Abo.",
        buy: function (p) { return "Jetzt kaufen · " + p; },
        back: "← Zurück zur Übersicht",
        backHref: "/web"
      };

  // ---- time used, kept across apps and visits ----
  var mem = 0;
  function read() {
    try {
      var n = parseInt(localStorage.getItem(KEY) || "0", 10);
      return n > 0 ? Math.max(n, mem) : mem;
    } catch (e) {
      return mem;
    }
  }
  function write(n) {
    mem = n;
    try { localStorage.setItem(KEY, String(n)); } catch (e) {}
  }

  var used = read();
  var onPage = 0;
  var started = false;
  var locked = false;

  function send(event, seconds) {
    var body = JSON.stringify({ app: app, event: event, lang: lang, seconds: seconds });
    try {
      if (navigator.sendBeacon && navigator.sendBeacon("/api/web/event", new Blob([body], { type: "text/plain" }))) return;
    } catch (e) {}
    try { fetch("/api/web/event", { method: "POST", body: body, keepalive: true }); } catch (e) {}
  }

  function clock(s) {
    s = Math.max(0, Math.round(s));
    var r = s % 60;
    return Math.floor(s / 60) + ":" + (r < 10 ? "0" : "") + r;
  }
  // `cur`: "CAD" for a visitor in Canada (/api/web/offer says so), otherwise the language's currency.
  function money(cents, cur) {
    var n = cents / 100;
    var s = n % 1 ? n.toFixed(2) : String(n);
    if (cur === "CAD") return en ? "CA$" + s : s.replace(".", ",") + " CA$";
    return en ? "$" + s : s.replace(".", ",") + " €";
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html) e.innerHTML = html;
    return e;
  }

  // ---- styles ----
  var css =
    "#kj-bar .kj-time{flex:none;display:flex;align-items:center;gap:6px;font-variant-numeric:tabular-nums;font-size:13px;color:#fff;opacity:.9}" +
    "#kj-bar .kj-time.kj-low{color:#ffd84d;opacity:1}" +
    "#kj-bar .kj-time svg{flex:none}" +
    "@media (max-width:760px){#kj-bar .kj-time{font-size:12px}#kj-bar .kj-time svg{display:none}#kj-bar .kj-buy{padding:0 10px}}" +
    "#kj-warn{position:fixed;top:calc(var(--kjbar) + 10px);left:50%;transform:translateX(-50%);z-index:9;max-width:calc(100% - 24px);box-sizing:border-box;background:#ffd84d;color:#0e0e10;font:14px/1.35 system-ui,-apple-system,sans-serif;padding:10px 14px;box-shadow:0 6px 24px rgba(14,14,16,.25)}" +
    "#kj-lock{position:fixed;left:0;right:0;bottom:0;top:var(--kjbar);z-index:9;display:flex;align-items:flex-start;justify-content:center;overflow:auto;-webkit-overflow-scrolling:touch;background:rgba(246,246,245,.9);-webkit-backdrop-filter:blur(7px);backdrop-filter:blur(7px);font:16px/1.5 system-ui,-apple-system,'Segoe UI',sans-serif;color:#0e0e10;padding:28px 14px;box-sizing:border-box}" +
    "#kj-lock *{box-sizing:border-box}" +
    ".kjl-card{width:100%;max-width:520px;margin:auto;background:#fff;border:1px solid #c9c9c6;box-shadow:0 30px 80px rgba(14,14,16,.18);padding:30px 30px 22px;outline:none}" +
    ".kjl-hud{margin:0;font:600 12px/1.4 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.14em;text-transform:uppercase;color:#5a5a60;display:flex;align-items:center;gap:8px}" +
    ".kjl-card h2{margin:10px 0 0;font-size:30px;line-height:1.1;letter-spacing:-.025em;font-weight:800}" +
    ".kjl-p{margin:10px 0 0;color:#3a3a40}" +
    ".kjl-opts{margin-top:22px;display:grid;grid-template-columns:1fr;border:1px solid #e3e3e1}" +
    ".kjl-opt{padding:20px;display:flex;flex-direction:column;min-width:0}" +
    ".kjl-opt+.kjl-opt{border-left:1px solid #e3e3e1}" +
    ".kjl-opt.kjl-offer{background:#f4f3ff;box-shadow:inset 0 0 0 2px #5145e5}" +
    ".kjl-opt h3{margin:8px 0 0;font-size:25px;line-height:1.1;letter-spacing:-.02em;font-weight:800}" +
    ".kjl-opt h3 s{font-weight:500;font-size:17px;color:#6a6a70;margin-right:6px}" +
    ".kjl-opt p.kjl-t{margin:8px 0 16px;font-size:14.5px;line-height:1.45;color:#3a3a40}" +
    ".kjl-count{font-variant-numeric:tabular-nums}" +
    ".kjl-tag{background:#ffd84d;color:#0e0e10;padding:2px 6px;letter-spacing:.1em}" +
    ".kjl-btn{margin-top:auto;display:flex;align-items:center;justify-content:center;min-height:48px;padding:10px 14px;border:0;width:100%;font:700 15.5px/1.2 system-ui,-apple-system,sans-serif;text-align:center;text-decoration:none;color:#fff;cursor:pointer}" +
    ".kjl-dark{background:#0e0e10}.kjl-dark:hover{background:#2a2a30}" +
    ".kjl-green{background:#15803d}.kjl-green:hover{background:#0f6a31}" +
    ".kjl-btn[disabled]{opacity:.6;cursor:default}" +
    ".kjl-link{margin:10px 0 0;padding:6px 0;background:none;border:0;font:14px/1.3 system-ui,-apple-system,sans-serif;color:#5a5a60;text-decoration:underline;text-underline-offset:3px;cursor:pointer;text-align:center;display:block;width:100%}" +
    ".kjl-link:hover{color:#0e0e10}" +
    ".kjl-trial{margin-top:14px;padding:16px 18px;background:#f6f6f5;border:1px solid #e3e3e1}" +
    ".kjl-trial h3{margin:6px 0 0;font-size:17px;line-height:1.25;font-weight:700}" +
    ".kjl-trial p.kjl-t{margin:6px 0 12px;font-size:14px;line-height:1.45;color:#3a3a40}" +
    ".kjl-ghost{min-height:42px;background:#fff;color:#0e0e10;border:1px solid #9a9aa0;font-weight:600;font-size:14.5px}.kjl-ghost:hover{border-color:#0e0e10}" +
    ".kjl-note{margin:10px 0 0;font-size:13.5px;line-height:1.4;color:#15803d}" +
    ".kjl-note.kjl-err{color:#b91c1c}" +
    ".kjl-in{width:100%;min-height:46px;padding:8px 12px;margin:0 0 8px;border:1px solid #9a9aa0;border-radius:0;background:#fff;font:16px/1.3 system-ui,-apple-system,sans-serif;color:#0e0e10}" +
    ".kjl-in:focus{outline:2px solid #5145e5;outline-offset:1px}" +
    ".kjl-hp{position:absolute;left:-9999px;width:1px;height:1px;opacity:0}" +
    ".kjl-back{display:inline-block;margin-top:16px;font-size:14px;color:#5a5a60;text-decoration:underline;text-underline-offset:3px}" +
    "@media (max-width:640px){#kj-lock{padding:14px 10px}.kjl-card{padding:20px 16px 14px}.kjl-card h2{font-size:24px}.kjl-opts{grid-template-columns:1fr}.kjl-opt+.kjl-opt{border-left:0;border-top:1px solid #e3e3e1}.kjl-opt{padding:16px}}";
  document.head.appendChild(el("style", "", css));

  // ---- the time left, in the bar ----
  var bar = document.getElementById("kj-bar");
  var timeEl = null;
  if (bar) {
    timeEl = el(
      "span",
      "kj-time",
      "<svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" aria-hidden=\"true\"><circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M12 7v5l3 2\"/></svg><span><span class=\"kj-w\">" + T.left + "</span><b></b></span>"
    );
    timeEl.title = T.leftTitle;
    bar.insertBefore(timeEl, bar.querySelector(".kj-buy"));
  }
  function showTime() {
    if (!timeEl) return;
    var left = Math.max(0, LIMIT - used);
    timeEl.querySelector("b").textContent = clock(left);
    timeEl.className = "kj-time" + (left <= WARN ? " kj-low" : "");
  }
  showTime();

  function warn() {
    var w = el("div", "", T.warn);
    w.id = "kj-warn";
    w.setAttribute("role", "status");
    document.body.appendChild(w);
    setTimeout(function () { if (w.parentNode) w.parentNode.removeChild(w); }, 14000);
  }

  // ---- the lock and its window ----
  var lockEl = null;
  var offerTimer = 0;
  var shownAt = 0;

  // Nothing reaches the app any more: it listens on the window and the canvas, we stop the events before it.
  function swallow(e) {
    if (!locked) return;
    var t = e.target;
    if (t && t.closest && (t.closest("#kj-lock") || t.closest("#kj-bar"))) return;
    e.stopImmediatePropagation();
  }
  var EVENTS = ["keydown", "keyup", "keypress", "wheel", "pointerdown", "pointerup", "pointermove", "mousedown", "mouseup", "mousemove", "click", "dblclick", "contextmenu", "touchstart", "touchmove", "touchend", "paste", "copy", "cut", "drop", "dragover"];

  function platform() {
    var ua = navigator.userAgent;
    if (/Windows NT/.test(ua)) return "windows";
    if (/Macintosh/.test(ua) && navigator.maxTouchPoints < 2) return "mac";
    return "other";
  }

  // The fallback under the purchase: smaller and calmer, so buying stays the first step.
  function trialOption() {
    var o = el("div", "kjl-trial");
    o.appendChild(el("p", "kjl-hud", T.trialHud));
    o.appendChild(el("h3", "", T.trialTitle));
    var os = platform();
    if (os === "other") {
      o.appendChild(el("p", "kjl-t", T.mailText));
      var form = el("form", "");
      form.noValidate = true;
      var input = el("input", "kjl-in");
      input.type = "email";
      input.required = true;
      input.autocomplete = "email";
      input.placeholder = T.mailLabel;
      input.setAttribute("aria-label", T.mailLabel);
      // The hidden field of the site's forms: people leave it empty (src/lib/form-guard.ts).
      var trap = el("input", "kjl-hp");
      trap.type = "text";
      trap.name = "website";
      trap.tabIndex = -1;
      trap.autocomplete = "off";
      trap.setAttribute("aria-hidden", "true");
      var button = el("button", "kjl-btn kjl-ghost", T.mailButton);
      button.type = "submit";
      var note = el("p", "kjl-note");
      note.setAttribute("role", "status");
      form.appendChild(input);
      form.appendChild(trap);
      form.appendChild(button);
      form.appendChild(note);
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        if (button.disabled) return;
        button.disabled = true;
        note.className = "kjl-note";
        note.textContent = "";
        send("trial");
        fetch("/api/send-link", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: input.value, lang: lang, website: trap.value, fillMs: Date.now() - shownAt })
        })
          .then(function (r) { return r.json().then(function (d) { return { ok: r.ok, d: d }; }); })
          .then(function (res) {
            if (res.ok) { note.textContent = T.mailSent; return; }
            note.className = "kjl-note kjl-err";
            note.textContent = (res.d && res.d.error) || T.mailFail;
            button.disabled = false;
          })
          .catch(function () {
            note.className = "kjl-note kjl-err";
            note.textContent = T.mailFail;
            button.disabled = false;
          });
      });
      o.appendChild(form);
      return o;
    }
    o.appendChild(el("p", "kjl-t", T.trialText));
    var mac = os === "mac";
    var a = el("a", "kjl-btn kjl-ghost", mac ? T.mac : T.win);
    a.href = mac ? "/download/mac" : "/download/windows";
    var note2 = el("p", "kjl-note");
    note2.setAttribute("role", "status");
    a.addEventListener("click", function () { send("trial"); note2.textContent = T.started; });
    var other = el("a", "kjl-link", mac ? T.otherWin : T.otherMac);
    other.href = mac ? "/download/windows" : "/download/mac";
    other.addEventListener("click", function () { send("trial"); note2.textContent = T.started; });
    o.appendChild(a);
    o.appendChild(note2);
    o.appendChild(other);
    return o;
  }

  function buyOption(data) {
    var o = el("div", "kjl-opt");
    var hasOffer = !!(data && data.offer && data.endsAt > Date.now());
    var checkout = "/api/license/checkout?lang=" + lang;
    clearInterval(offerTimer);
    if (!hasOffer) {
      o.appendChild(el("p", "kjl-hud", T.buyHud));
      o.appendChild(el("h3", "", data && data.regular ? money(data.regular, data.currency) : "Koja Office"));
      o.appendChild(el("p", "kjl-t", T.buyText));
      var b = el("a", "kjl-btn kjl-green", data && data.regular ? T.buy(money(data.regular, data.currency)) : T.buy("Koja Office"));
      b.href = checkout;
      b.rel = "nofollow";
      b.addEventListener("click", function () { send("buy"); });
      o.appendChild(b);
      return o;
    }
    o.className = "kjl-opt kjl-offer";
    o.appendChild(el("p", "kjl-hud", "<span class=\"kjl-tag\">" + T.now + "</span>" + T.offerHud));
    o.appendChild(el("h3", "", "<s>" + money(data.regular, data.currency) + "</s>" + money(data.cents)));
    var left = function () { return (data.endsAt - Date.now()) / 1000; };
    var text = el("p", "kjl-t", T.offerText(clock(left())));
    o.appendChild(text);
    var buy = el("a", "kjl-btn kjl-green", T.buyOffer(money(data.cents)));
    buy.href = checkout + "&offer=web";
    buy.rel = "nofollow";
    buy.addEventListener("click", function () { send("buy_offer"); });
    o.appendChild(buy);
    var no = el("button", "kjl-link", T.decline);
    no.type = "button";
    var end = function (declined) {
      clearInterval(offerTimer);
      if (declined) {
        send("decline");
        try {
          fetch("/api/web/offer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "decline", lang: lang }), keepalive: true });
        } catch (e) {}
      }
      if (o.parentNode) o.parentNode.replaceChild(buyOption({ offer: false, regular: data.regular, currency: data.currency }), o);
    };
    no.addEventListener("click", function () { end(true); });
    o.appendChild(no);
    offerTimer = setInterval(function () {
      var s = left();
      if (s <= 0) { end(false); return; }
      var c = text.querySelector(".kjl-count");
      if (c) c.textContent = clock(s);
    }, 1000);
    return o;
  }

  function lock(fresh) {
    if (locked) return;
    locked = true;
    shownAt = Date.now();
    for (var i = 0; i < EVENTS.length; i++) window.addEventListener(EVENTS[i], swallow, true);
    var canvas = document.querySelector("body > canvas");
    if (canvas) {
      canvas.setAttribute("inert", "");
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.pointerEvents = "none";
    }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    var w = document.getElementById("kj-warn");
    if (w && w.parentNode) w.parentNode.removeChild(w);

    lockEl = el("div", "");
    lockEl.id = "kj-lock";
    var card = el("div", "kjl-card");
    card.setAttribute("role", "dialog");
    card.setAttribute("aria-modal", "true");
    card.setAttribute("aria-labelledby", "kjl-h");
    card.tabIndex = -1;
    card.appendChild(el("p", "kjl-hud", T.hud));
    var h = el("h2", "", T.title);
    h.id = "kjl-h";
    card.appendChild(h);
    card.appendChild(el("p", "kjl-p", T.intro));
    var opts = el("div", "kjl-opts");
    var buySlot = buyOption(null);
    opts.appendChild(buySlot);
    card.appendChild(opts);
    card.appendChild(trialOption());
    var back = el("a", "kjl-back", T.back);
    back.href = T.backHref;
    card.appendChild(back);
    lockEl.appendChild(card);
    document.body.appendChild(lockEl);
    try { card.focus(); } catch (e) {}

    if (fresh) send("limit", used);
    fetch("/api/web/offer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "open", lang: lang }) })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var next = buyOption(data);
        opts.replaceChild(next, buySlot);
        buySlot = next;
        if (data && data.offer) send("offer");
      })
      .catch(function () {});
  }

  // ---- counting ----
  function begin() {
    if (started) return;
    started = true;
    if (!locked) send("start");
  }
  window.addEventListener("TrunkApplicationStarted", begin);
  if (window.wasmBindings) begin();

  if (used >= LIMIT) lock(false);

  setInterval(function () {
    if (locked || !started || document.hidden) return;
    used = Math.max(used, read()) + 1;
    onPage += 1;
    write(used);
    showTime();
    if (LIMIT - used === WARN) warn();
    if (used >= LIMIT) lock(true);
  }, 1000);

  var left = false;
  function leave() {
    if (left || !started || !onPage) return;
    left = true;
    send("leave", onPage);
  }
  window.addEventListener("pagehide", leave);
  // A page that comes back from the browser's back/forward cache counts again.
  window.addEventListener("pageshow", function (e) { if (e.persisted) { left = false; onPage = 0; } });
})();
