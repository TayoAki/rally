"use client";

import { useEffect, useState } from "react";
import { Printer } from "@phosphor-icons/react/dist/ssr";
import { API_URL, SITE_NAME } from "@/lib/site";

interface Report {
  campaign: { name: string; advertiser: string; type: string; start_at: string; end_at: string; phase: string };
  totals: { impressions: number; clicks: number; ctr: number };
  by_placement: { placement: string; impressions: number; clicks: number }[];
  daily: { day: string; impressions: number; clicks: number }[];
  game: { plays: number; rounds: number; play_minutes: number } | null;
  tournament: { entrants: number; top: { rank: number; name: string; score: number }[] } | null;
  generated_at: string;
}

const TYPE: Record<string, string> = { takeover: "Home page takeover", tournament: "Sponsored tournament", branded_game: "Branded game", sponsored_card: "Sponsored cards" };
const PLACE: Record<string, string> = {
  home_takeover: "Home page takeover", home_card: "Home page card", home_branded: "Home page feature", game_sponsor: "Game page strip",
  tournament_page: "Tournament page", tournament_banner: "Tournament banner", tournaments_list: "Tournaments list",
};
const n = (v: number) => v.toLocaleString("en-US");
const pct = (v: number) => `${(v * 100).toFixed(2)}%`;
const day = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export function ReportView({ token }: { token: string }) {
  const [r, setR] = useState<Report | null>(null);
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    fetch(`${API_URL}/api/report/${encodeURIComponent(token)}`)
      .then((x) => (x.ok ? x.json() : Promise.reject()))
      .then(setR)
      .catch(() => setMissing(true));
  }, [token]);
  if (missing) return <div className="mx-auto max-w-xl rounded-[18px] border border-line bg-surface p-8 text-center">This report link isn&apos;t valid. Ask your {SITE_NAME} contact for a new one.</div>;
  if (!r) return <div className="mx-auto h-64 max-w-5xl animate-pulse rounded-[18px] border border-line bg-surface" />;
  const max = Math.max(1, ...r.daily.map((d) => d.impressions));
  const card = "rounded-[18px] border border-line bg-surface p-5 print:border-black/20";
  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="mr-auto">
          <div className="text-sm font-semibold uppercase tracking-wider text-coral">{SITE_NAME} campaign report</div>
          <h1 className="font-display text-3xl font-bold">{r.campaign.name}</h1>
          <p className="text-muted">{r.campaign.advertiser} · {TYPE[r.campaign.type] ?? r.campaign.type} · {day(r.campaign.start_at)} – {day(r.campaign.end_at)} · <span className="capitalize">{r.campaign.phase}</span></p>
        </div>
        <button onClick={() => print()} className="inline-flex h-10 items-center gap-2 rounded-full border border-line bg-raised px-4 text-sm font-semibold print:hidden"><Printer className="h-4 w-4" /> Print or save PDF</button>
      </div>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Impressions", n(r.totals.impressions)], ["Clicks", n(r.totals.clicks)], ["Click-through rate", pct(r.totals.ctr)],
          ...(r.tournament ? [["Tournament entrants", n(r.tournament.entrants)]] : r.game ? [["Game plays", n(r.game.plays)]] : []),
        ].map(([k, v]) => (
          <div key={k} className={card}><div className="text-xs text-muted">{k}</div><div className="mt-1 font-display text-3xl font-bold tabular-nums">{v}</div></div>
        ))}
      </div>
      <div className={card}>
        <h2 className="font-display text-lg font-bold">Impressions by day</h2>
        <div className="mt-4 flex h-44 items-end gap-1">
          {r.daily.map((d) => (
            <div key={d.day} className="flex h-full max-w-[56px] flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.impressions} impressions, ${d.clicks} clicks`}>
              <span className="text-[10px] text-muted">{d.impressions || ""}</span>
              <div className="flex w-full flex-1 items-end"><div className="w-full rounded-t bg-teal/80" style={{ height: `${Math.max(2, (d.impressions / max) * 100)}%` }} /></div>
              <span className="text-[10px] text-muted">{d.day.slice(5)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className={card}>
          <h2 className="font-display text-lg font-bold">By placement</h2>
          <table className="mt-3 w-full text-sm">
            <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr><th className="py-1">Placement</th><th className="py-1 text-right">Impr.</th><th className="py-1 text-right">Clicks</th><th className="py-1 text-right">CTR</th></tr></thead>
            <tbody className="divide-y divide-line">
              {r.by_placement.length ? r.by_placement.map((p) => (
                <tr key={p.placement}><td className="py-2">{PLACE[p.placement] ?? p.placement}</td><td className="py-2 text-right tabular-nums">{n(p.impressions)}</td><td className="py-2 text-right tabular-nums">{n(p.clicks)}</td><td className="py-2 text-right tabular-nums">{p.impressions ? pct(p.clicks / p.impressions) : "–"}</td></tr>
              )) : <tr><td colSpan={4} className="py-2 text-muted">No data yet.</td></tr>}
            </tbody>
          </table>
        </div>
        {(r.game || r.tournament) && (
          <div className={card}>
            <h2 className="font-display text-lg font-bold">{r.tournament ? "Tournament" : "Game engagement"}</h2>
            {r.game && (
              <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div><dt className="text-muted">Plays</dt><dd className="font-display text-xl font-bold">{n(r.game.plays)}</dd></div>
                <div><dt className="text-muted">Rounds</dt><dd className="font-display text-xl font-bold">{n(r.game.rounds)}</dd></div>
                <div><dt className="text-muted">Minutes played</dt><dd className="font-display text-xl font-bold">{n(r.game.play_minutes)}</dd></div>
              </dl>
            )}
            {r.tournament && r.tournament.top.length > 0 && (
              <ol className="mt-4 divide-y divide-line text-sm">
                {r.tournament.top.map((t) => <li key={t.rank} className="flex justify-between py-1.5"><span>{t.rank}. {t.name}</span><span className="tabular-nums">{n(t.score)}</span></li>)}
              </ol>
            )}
          </div>
        )}
      </div>
      <p className="text-xs text-muted">An impression is counted when at least half of a placement is on screen for one second, once per page view. Generated {new Date(r.generated_at).toLocaleString()}.</p>
    </div>
  );
}
