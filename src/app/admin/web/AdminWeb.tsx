"use client";

import { useCallback, useState } from "react";
import { RefreshCw } from "lucide-react";
import { AdminHeader, AdminLogin, adminFetch, useAdmin } from "../admin-client";
import type { WebAppRow, WebCounts, WebDay } from "@/lib/web-stats";

/**
 * /admin/web: who used the browser versions of the apps (/web/<app>) and what they did when the five test minutes
 * were over. The figures come from koja_web_events (src/app/api/web/event), counted by /api/admin/web.
 */
type Data = { missing: boolean; truncated?: boolean; days: WebDay[]; total: WebCounts; apps: (WebAppRow & { name: string })[] };

const RANGES = [3, 7, 14, 30];
const num = (n: number) => n.toLocaleString("de-DE");
const minutes = (seconds: number, visits: number) => (visits ? `${(seconds / visits / 60).toLocaleString("de-DE", { maximumFractionDigits: 1 })} min` : "–");
const dayLabel = (day: string) => new Date(`${day}T12:00:00Z`).toLocaleDateString("de-DE", { weekday: "short", day: "2-digit", month: "2-digit", timeZone: "UTC" });

const th = "hud whitespace-nowrap px-3 py-2 text-right first:text-left";
const td = "whitespace-nowrap px-3 py-2 text-right tabular-nums first:text-left";

export default function AdminWeb() {
  const [range, setRange] = useState(3);
  const [data, setData] = useState<Data | null>(null);
  const [busy, setBusy] = useState(false);
  const onData = useCallback((d: Data) => setData(d), []);
  const admin = useAdmin<Data>("/api/admin/web?days=3", onData);

  async function show(days: number) {
    setRange(days);
    setBusy(true);
    try {
      setData((await adminFetch(`/api/admin/web?days=${days}`, "GET", admin.password)) as Data);
    } catch {
      // The sign-in state shows the error on the next load.
    } finally {
      setBusy(false);
    }
  }

  if (!admin.authed) {
    return <AdminLogin title="Browser-Apps" password={admin.password} setPassword={admin.setPassword} error={admin.error} onSubmit={() => admin.load()} />;
  }

  const t = data?.total;
  const cells = t
    ? [
        { label: "Nutzer", value: num(t.visitors), note: "pro Tag gezählt" },
        { label: "App-Starts", value: num(t.starts), note: `Ø ${minutes(t.seconds, t.starts)} je Start` },
        { label: "20 Minuten erreicht", value: num(t.limit), note: t.starts ? `${Math.round((t.limit / Math.max(1, t.visitors)) * 100)} % der Nutzer` : "" },
        { label: "Testversion", value: num(t.trial), note: "Klicks im Fenster" },
        { label: "Kauf-Klick Angebot", value: num(t.buyOffer), note: `von ${num(t.offer)} gezeigten` },
        { label: "Kauf-Klick normal", value: num(t.buy), note: `${num(t.decline)} × Angebot abgelehnt` },
      ]
    : [];

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 md:px-10">
      <AdminHeader title="Browser-Apps" active="/admin/web" onLogout={admin.logout}>
        <button type="button" className="btn-secondary" onClick={() => show(range)} disabled={busy}>
          <RefreshCw size={15} aria-hidden /> Aktualisieren
        </button>
      </AdminHeader>

      <div className="mt-6 flex flex-wrap items-center gap-2" role="group" aria-label="Zeitraum">
        {RANGES.map((d) => (
          <button key={d} type="button" onClick={() => show(d)} aria-pressed={d === range} className={`tag !px-3 !py-2 ${d === range ? "!border-foreground !bg-foreground !text-white" : ""}`}>
            {d} Tage
          </button>
        ))}
        <span className="text-sm text-muted">heute eingeschlossen, Tage nach deutscher Zeit</span>
      </div>

      {data?.missing && (
        <p className="mt-6 border-l-2 border-red-700 pl-3 text-sm font-medium text-red-700" role="alert">
          Die Tabelle koja_web_events gibt es noch nicht. Führe supabase/migrations/20261207160000_koja_web_events.sql in Supabase aus (SQL Editor), dann wird gezählt.
        </p>
      )}
      {data?.truncated && <p className="mt-6 text-sm text-muted">Sehr viele Einträge: Die Zahlen sind für diesen Zeitraum unvollständig. Wähle einen kürzeren.</p>}

      {data && (
        <>
          <div className="mt-6 grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-3">
            {cells.map((c) => (
              <div key={c.label} className="bg-white p-5">
                <p className="hud">{c.label}</p>
                <p className="display mt-2 text-[2rem] leading-none">{c.value}</p>
                <p className="mt-2 text-sm text-muted">{c.note}</p>
              </div>
            ))}
          </div>

          <h2 className="display mt-10 text-[1.3rem]">Pro Tag</h2>
          <div className="mt-3 overflow-x-auto border border-border">
            <table className="w-full min-w-[720px] border-collapse text-[15px]">
              <thead>
                <tr className="border-b border-border bg-surface">
                  {["Tag", "Nutzer", "Starts", "Ø Nutzung", "20 min erreicht", "Testversion", "Angebot gezeigt", "Kauf Angebot", "Kauf normal"].map((h) => (
                    <th key={h} className={th} scope="col">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.days.map((d) => (
                  <tr key={d.day} className="border-b border-border last:border-0">
                    <td className={td}>{dayLabel(d.day)}</td>
                    <td className={`${td} font-semibold`}>{num(d.visitors)}</td>
                    <td className={td}>{num(d.starts)}</td>
                    <td className={td}>{minutes(d.seconds, d.starts)}</td>
                    <td className={td}>{num(d.limit)}</td>
                    <td className={td}>{num(d.trial)}</td>
                    <td className={td}>{num(d.offer)}</td>
                    <td className={td}>{num(d.buyOffer)}</td>
                    <td className={td}>{num(d.buy)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="display mt-10 text-[1.3rem]">Pro App</h2>
          {data.apps.length === 0 ? (
            <p className="mt-3 text-muted">In diesem Zeitraum hat niemand eine Browser-App geöffnet.</p>
          ) : (
            <div className="mt-3 overflow-x-auto border border-border">
              <table className="w-full min-w-[420px] border-collapse text-[15px]">
                <thead>
                  <tr className="border-b border-border bg-surface">
                    {["App", "Nutzer", "Starts", "Ø Nutzung"].map((h) => (
                      <th key={h} className={th} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.apps.map((a) => (
                    <tr key={a.app} className="border-b border-border last:border-0">
                      <td className={td}>{a.name}</td>
                      <td className={`${td} font-semibold`}>{num(a.visitors)}</td>
                      <td className={td}>{num(a.starts)}</td>
                      <td className={td}>{minutes(a.seconds, a.starts)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted">
            Nutzer werden pro Tag gezählt, ohne Cookie: Wer an zwei Tagen kommt, zählt in der Summe zweimal. Die Kauf-Zahlen sind Klicks auf die Knöpfe im Fenster nach den 20 Minuten, keine abgeschlossenen
            Käufe. Käufe zum Angebotspreis erkennst du in Stripe am Betrag 44,95 und am Vermerk koja_offer.
          </p>
        </>
      )}
    </main>
  );
}
