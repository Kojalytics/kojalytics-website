"use client";

import { useCallback, useMemo, useState } from "react";
import { AlertTriangle, Ban, Info, Save, X } from "lucide-react";
import { AdminHeader, AdminLogin, adminFetch, field, useAdmin } from "../admin-client";
import {
  DEFAULT_PRICES,
  checkPrices,
  endOfBerlinDay,
  exactPercent,
  isSaleOn,
  regularIn,
  roundedPercent,
  saleIn,
  saleLastDay,
  type Finding,
  type PriceHistoryEntry,
  type PriceSettings,
} from "@/lib/price-settings";

/**
 * /admin/preise: the owner sets the one-time price and an optional sale. Saved prices apply at once on the site, in
 * the browser apps and in the checkout, in euros and dollars alike. The checks of src/lib/price-settings.ts run live
 * here and again on the server before saving.
 */

type Data = { current: PriceSettings; history: PriceHistoryEntry[]; missing: boolean; now: number; cyberWeek?: boolean };

/** "49" → 4900, "49,90" → 4990, "" → null, anything else → NaN. */
function toCents(text: string): number | null {
  const t = text.trim().replace(/\s|€|\$/g, "");
  if (!t) return null;
  if (!/^\d{1,4}([.,]\d{1,2})?$/.test(t)) return NaN;
  return Math.round(Number(t.replace(",", ".")) * 100);
}
const toText = (cents: number | null) => (cents === null ? "" : (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: cents % 100 ? 2 : 0 }));
const eur = (cents: number) => (cents / 100).toLocaleString("de-DE", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 }) + " €";
const usd = (cents: number) => "$" + (cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 });
const when = (iso: string) => new Date(iso).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Berlin" });
const dayText = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("de-DE", { day: "numeric", month: "long", year: "numeric" });
const todayBerlin = () => new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });

type Form = { standard: string; saleOn: boolean; sale: string; lastDay: string; labelDe: string; labelEn: string; ads: string };

const formFrom = (p: PriceSettings): Form => ({
  standard: toText(p.standard),
  // A sale that has ended starts unticked; its price stays filled in for the next one.
  saleOn: isSaleOn(p),
  sale: toText(p.sale),
  lastDay: saleLastDay(p) ?? "",
  labelDe: p.labelDe,
  labelEn: p.labelEn,
  ads: toText(p.adsPrice),
});

/** What the form says now as a price state, or a message what's wrong with it. */
function stateFrom(f: Form): PriceSettings | string {
  const standard = toCents(f.standard);
  if (standard === null || Number.isNaN(standard)) return "Bitte einen Standardpreis eingeben, z. B. 49 oder 49,90.";
  const sale = f.saleOn ? toCents(f.sale) : null;
  if (f.saleOn && (sale === null || Number.isNaN(sale))) return "Bitte einen Aktionspreis eingeben, z. B. 39.";
  const ads = toCents(f.ads);
  if (Number.isNaN(ads)) return "Den Preis in den Werbeanzeigen bitte als Zahl eingeben (oder leer lassen).";
  const saleEndsAt = f.saleOn && f.lastDay ? endOfBerlinDay(f.lastDay) : null;
  if (f.saleOn && f.lastDay && !saleEndsAt) return "Ungültiger letzter Tag.";
  return {
    standard,
    sale,
    saleEndsAt,
    labelDe: f.labelDe.trim() || "Aktion",
    labelEn: f.labelEn.trim() || "Sale",
    adsPrice: ads,
    since: new Date().toISOString(),
  };
}

const LEVEL = {
  block: { icon: Ban, cls: "border-red-700 text-red-800", title: "Gesperrt" },
  confirm: { icon: AlertTriangle, cls: "border-amber-600 text-amber-900", title: "Bitte bestätigen" },
  info: { icon: Info, cls: "border-border-strong text-foreground", title: "Hinweis" },
};

function Findings({ findings }: { findings: Finding[] }) {
  if (!findings.length) return <p className="border-l-2 border-success pl-3 text-sm text-success">Keine Einwände.</p>;
  return (
    <ul className="grid gap-2">
      {findings.map((f, i) => {
        const L = LEVEL[f.level];
        return (
          <li key={i} className={`flex gap-3 border-l-2 bg-surface px-3 py-2 text-sm leading-relaxed ${L.cls}`}>
            <L.icon size={16} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              <b className="font-semibold">{L.title}:</b> {f.text}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

/** The header element as the site shows it, on the dark phone header and the white desktop header. */
function ChipPreview({ p }: { p: PriceSettings }) {
  const sale = saleIn(p, "EUR")!;
  const regular = regularIn(p, "EUR");
  const pct = roundedPercent(regular, sale);
  const last = saleLastDay(p);
  const cap = last ? `${p.labelDe} · bis ${last.slice(8, 10)}.${last.slice(5, 7)}.` : `${p.labelDe} · Rabattaktion`;
  const chip = (
    <span className="offer-chip">
      <span className="offer-chip-cap">{cap}</span>
      <span className="offer-chip-row">
        <span className="offer-chip-pct">−{pct} %</span>
        <span>{eur(sale)}</span>
        <s className="offer-chip-was">{eur(regular)}</s>
      </span>
    </span>
  );
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="flex h-14 items-center justify-end bg-[#0e0e10] px-4 text-white">{chip}</div>
      <div className="flex h-14 items-center justify-end border border-border bg-white px-4 text-foreground">{chip}</div>
    </div>
  );
}

export default function AdminPrices() {
  const [data, setData] = useState<Data | null>(null);
  const [form, setForm] = useState<Form>(formFrom(DEFAULT_PRICES));
  const [confirmed, setConfirmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  const onData = useCallback((d: Data) => {
    setData(d);
    setForm(formFrom(d.current));
    setConfirmed(false);
  }, []);
  const admin = useAdmin<Data>("/api/admin/prices", onData);

  const state = useMemo(() => stateFrom(form), [form]);
  // The history oldest first, as the checks take it.
  const findings = useMemo(() => (typeof state === "string" || !data ? [] : checkPrices(state, [...data.history].reverse())), [state, data]);
  const blocked = typeof state === "string" || findings.some((f) => f.level === "block");
  const needsConfirm = findings.some((f) => f.level === "confirm");
  const current = data?.current ?? DEFAULT_PRICES;
  const saleNow = isSaleOn(current);
  const set = (patch: Partial<Form>) => {
    setForm((f) => ({ ...f, ...patch }));
    setConfirmed(false);
    setMessage(null);
  };

  async function save(next: PriceSettings | string, confirm: boolean) {
    if (typeof next === "string") return;
    setBusy(true);
    setMessage(null);
    try {
      await adminFetch("/api/admin/prices", "POST", admin.password, { prices: next, confirm });
      await admin.load();
      setMessage({ ok: true, text: "Gespeichert. Seite, Browser-Apps und Checkout nutzen die neuen Preise ab sofort (die Browser-Apps nach spätestens einer Minute)." });
    } catch (err) {
      const d = (err as { data?: { findings?: Finding[] } }).data;
      setMessage({ ok: false, text: (err as Error).message + (d?.findings?.length ? " Siehe Hinweise oben." : "") });
    } finally {
      setBusy(false);
    }
  }

  if (!admin.authed) {
    return <AdminLogin title="Preise festlegen" password={admin.password} setPassword={admin.setPassword} error={admin.error} onSubmit={() => admin.load()} />;
  }

  const preview = typeof state === "string" ? null : state;
  const last = saleLastDay(current);

  return (
    <main className="mx-auto max-w-5xl px-5 py-12 md:px-10">
      <AdminHeader title="Preise festlegen" active="/admin/preise" onLogout={admin.logout} />

      {data?.cyberWeek && (
        <p className="mt-6 border-l-2 border-yellow-600 bg-surface px-3 py-2 text-sm text-foreground" role="status">
          <b>Cyber Week ist an</b> (Schalter <code>CYBER_WEEK</code> in <code>src/lib/price-settings.ts</code>): Seite und Kasse zeigen 79 € / $79
          durchgestrichen und 49 € / $49 mit dem Rabattcode CYBERWEEK49, ohne Enddatum. Was du hier speicherst, gilt erst, wenn der Schalter
          wieder aus ist (<code>on: false</code>, dann neu deployen).
        </p>
      )}

      {data?.missing && (
        <p className="mt-6 border-l-2 border-red-700 bg-surface px-3 py-2 text-sm text-red-800" role="alert">
          Die Tabelle <code>koja_prices</code> fehlt in Supabase. Bis die Migration <code>supabase/migrations/20261203120000_koja_prices.sql</code> läuft,
          verkauft die Seite zu 49 € / $49 ohne Aktion, und Speichern geht nicht.
        </p>
      )}

      {/* What applies now */}
      <section className="mt-8 border border-border p-5 md:p-6">
        <p className="hud">Jetzt auf der Seite und im Checkout</p>
        <p className="display mt-3 text-[1.6rem] leading-tight">
          {saleNow ? (
            <>
              {eur(saleIn(current, "EUR")!)} <s className="text-[0.7em] text-faint">{eur(regularIn(current, "EUR"))}</s>{" "}
              <span className="offer-tag align-middle">−{roundedPercent(regularIn(current, "EUR"), saleIn(current, "EUR")!)} %</span>
            </>
          ) : (
            <>{eur(regularIn(current, "EUR"))} einmalig</>
          )}
        </p>
        <p className="mt-2 text-sm text-muted">
          {saleNow
            ? `Aktion „${current.labelDe}“ ${last ? `bis einschließlich ${dayText(last)}` : "ohne Enddatum"}. In US-Dollar: ${usd(saleIn(current, "USD")!)} statt ${usd(regularIn(current, "USD"))}.`
            : `Keine Aktion. In US-Dollar: ${usd(regularIn(current, "USD"))}.`}{" "}
          Gilt seit {when(current.since)}.
        </p>
        {saleNow && (
          <button
            type="button"
            className="btn-secondary mt-4"
            disabled={busy}
            onClick={() => {
              if (confirm("Aktion jetzt beenden? Die Seite zeigt sofort wieder den Standardpreis ohne Streichpreis.")) save({ ...current, sale: null, saleEndsAt: null, since: new Date().toISOString() }, true);
            }}
          >
            <X size={15} aria-hidden /> Aktion jetzt beenden
          </button>
        )}
      </section>

      {/* The form */}
      <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
        <div className="grid content-start gap-5">
          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">Standardpreis (Einmalkauf)</span>
            <span className="flex items-center gap-2">
              <input inputMode="decimal" value={form.standard} onChange={(e) => set({ standard: e.target.value })} className={`${field} max-w-40 font-mono`} />
              <span className="text-muted">€ und $</span>
            </span>
            <span className="text-sm text-muted">Gilt in Euro und US-Dollar gleich: 49 heißt 49 € und $49. Der Monatspreis (19,99 €) bleibt unverändert.</span>
          </label>

          <label className="flex items-center gap-3">
            <input type="checkbox" checked={form.saleOn} onChange={(e) => set({ saleOn: e.target.checked })} className="h-5 w-5 accent-[#0e0e10]" />
            <span className="text-sm font-semibold">Aktion mit Aktionspreis</span>
          </label>

          {form.saleOn && (
            <div className="grid gap-5 border-l-2 border-[#ffd84d] pl-4">
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold">Aktionspreis</span>
                <span className="flex items-center gap-2">
                  <input inputMode="decimal" value={form.sale} onChange={(e) => set({ sale: e.target.value })} className={`${field} max-w-40 font-mono`} />
                  <span className="text-muted">€ und $</span>
                </span>
                {preview?.sale !== null && preview && (
                  <span className="text-sm text-muted">
                    Rabatt oben rechts: −{roundedPercent(preview.standard, preview.sale!)} % (aufgerundet, genau{" "}
                    {exactPercent(preview.standard, preview.sale!).toLocaleString("de-DE", { maximumFractionDigits: 2 })} %)
                  </span>
                )}
              </label>
              <label className="grid gap-1.5">
                <span className="text-sm font-semibold">Letzter Tag der Aktion</span>
                <input type="date" min={todayBerlin()} value={form.lastDay} onChange={(e) => set({ lastDay: e.target.value })} className={`${field} max-w-52 font-mono`} />
                <span className="text-sm text-muted">Die Aktion endet um Mitternacht nach diesem Tag (deutsche Zeit), die Seite stellt sich selbst zurück. Leer: bis du sie beendest.</span>
              </label>
              <div className="grid gap-3 sm:grid-cols-2">
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold">Name der Aktion (deutsch)</span>
                  <input value={form.labelDe} maxLength={40} onChange={(e) => set({ labelDe: e.target.value })} placeholder="Black Friday" className={field} />
                </label>
                <label className="grid gap-1.5">
                  <span className="text-sm font-semibold">Name der Aktion (englisch)</span>
                  <input value={form.labelEn} maxLength={40} onChange={(e) => set({ labelEn: e.target.value })} placeholder="Black Friday" className={field} />
                </label>
              </div>
            </div>
          )}

          <label className="grid gap-1.5">
            <span className="text-sm font-semibold">Preis in den laufenden Meta-Werbeanzeigen</span>
            <span className="flex items-center gap-2">
              <input inputMode="decimal" value={form.ads} onChange={(e) => set({ ads: e.target.value })} className={`${field} max-w-40 font-mono`} />
              <span className="text-muted">€</span>
            </span>
            <span className="text-sm text-muted">Nur für die Warnung, wenn Seite und Werbung nicht zusammenpassen. Leer: nicht prüfen.</span>
          </label>
        </div>

        <div className="grid content-start gap-5">
          <div>
            <p className="hud mb-3">Vorschau oben rechts (Handy dunkel, Laptop hell)</p>
            {preview && preview.sale !== null && preview.sale < preview.standard ? (
              <ChipPreview p={preview} />
            ) : (
              <p className="text-sm text-muted">Ohne Aktion zeigt die Kopfzeile den normalen Kaufknopf: „Koja Office kaufen · {preview ? eur(preview.standard) : "…"}“.</p>
            )}
          </div>
          <div>
            <p className="hud mb-3">Prüfung</p>
            {typeof state === "string" ? <p className="border-l-2 border-red-700 pl-3 text-sm text-red-800">{state}</p> : <Findings findings={findings} />}
          </div>
          {needsConfirm && !blocked && (
            <label className="flex items-start gap-3 text-sm">
              <input type="checkbox" checked={confirmed} onChange={(e) => setConfirmed(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#0e0e10]" />
              <span>Ich habe die Hinweise gelesen und will trotzdem speichern.</span>
            </label>
          )}
          <button type="button" className="btn-primary" disabled={busy || blocked || (needsConfirm && !confirmed) || !!data?.missing} onClick={() => save(state, confirmed)}>
            <Save size={15} aria-hidden /> {busy ? "Wird gespeichert …" : "Speichern und sofort anwenden"}
          </button>
          {message && (
            <p className={`border-l-2 pl-3 text-sm ${message.ok ? "border-success text-success" : "border-red-700 text-red-800"}`} role="status">
              {message.text}
            </p>
          )}
        </div>
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <h2 className="display text-[1.3rem]">Regeln, die das Panel prüft</h2>
        <ul className="mt-4 grid max-w-3xl gap-3 text-[15px] leading-relaxed text-muted">
          <li>
            <b className="text-foreground">Streichpreis (§ 11 PAngV):</b> Durchgestrichen werden darf nur der niedrigste Preis der letzten 30 Tage vor Beginn der
            Aktion. Ein Streichpreis von 79 € geht also erst, wenn vorher mindestens 30 Tage wirklich 79 € galten. Das Panel sperrt alles andere.
          </li>
          <li>
            <b className="text-foreground">Echte Fristen (UWG Anhang I Nr. 7):</b> Ein angekündigtes Ende darf nicht erfunden oder immer wieder verlängert werden.
            Das Panel fragt nach, bevor du das Ende einer laufenden Aktion nach hinten schiebst.
          </li>
          <li>
            <b className="text-foreground">Werbung und Seite:</b> Nennen die Meta-Anzeigen einen anderen Preis oder keinen Streichpreis, passt eine Aktion auf der
            Seite nicht dazu. Das Panel weist darauf hin.
          </li>
        </ul>
      </section>

      <section className="mt-12 border-t border-border pt-8">
        <h2 className="display text-[1.3rem]">Preishistorie</h2>
        <p className="mt-2 text-sm text-muted">Jede Änderung wird gespeichert und nie gelöscht; sie ist die Grundlage der 30-Tage-Prüfung.</p>
        <div className="mt-5 overflow-x-auto border border-border">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-surface">
              <tr>
                {["Gilt ab", "Standard", "Aktion", "Aktion bis", "Werbung", "Notiz"].map((h) => (
                  <th key={h} className="hud px-4 py-2 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(data?.history ?? []).map((h, i) => {
                const lastDay = saleLastDay(h);
                return (
                  <tr key={h.id ?? i} className="border-t border-border">
                    <td className="px-4 py-2 font-mono">{when(h.since)}</td>
                    <td className="px-4 py-2">{eur(h.standard)}</td>
                    <td className="px-4 py-2">{h.sale !== null ? `${eur(h.sale)} · ${h.labelDe}` : "–"}</td>
                    <td className="px-4 py-2">{h.sale !== null ? (lastDay ? dayText(lastDay) : "ohne Ende") : "–"}</td>
                    <td className="px-4 py-2">{h.adsPrice !== null ? eur(h.adsPrice) : "–"}</td>
                    <td className="px-4 py-2 text-muted">{h.note ?? ""}</td>
                  </tr>
                );
              })}
              {!data?.history.length && (
                <tr>
                  <td colSpan={6} className="px-4 py-3 text-muted">
                    Noch keine Einträge.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
