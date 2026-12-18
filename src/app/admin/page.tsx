"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle, WarningCircle, SignOut, ArrowSquareOut, Star } from "@phosphor-icons/react/dist/ssr";
import { API_URL, ADS_ON, AD_SLOTS, SITE_URL } from "@/lib/site";
import { GENRES, type ApiGame } from "@/lib/catalog";

type Tab = "overview" | "review" | "games" | "add" | "inbox" | "payouts";
const TOKEN_KEY = "rally-admin-token";

async function api<T>(token: string, path: string, init?: RequestInit): Promise<T> {
  const r = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { "content-type": "application/json", "x-admin-token": token, ...(init?.headers || {}) },
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `Request failed (${r.status})`);
  return d as T;
}

const btn = "inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition disabled:opacity-50";
const card = "rounded-[18px] border border-line bg-surface p-5";

function Login({ onToken }: { onToken: (t: string) => void }) {
  const [t, setT] = useState("");
  const [err, setErr] = useState("");
  return (
    <form
      className={`${card} mx-auto mt-10 max-w-md space-y-3`}
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await api(t.trim(), "/admin/overview");
          sessionStorage.setItem(TOKEN_KEY, t.trim());
          onToken(t.trim());
        } catch {
          setErr("That admin token was not accepted.");
        }
      }}
    >
      <h1 className="font-display text-2xl font-bold">Rally admin</h1>
      <p className="text-sm text-muted">Paste the ADMIN_TOKEN from the rally-api service&apos;s variables in Railway. It stays in this tab only.</p>
      <input type="password" value={t} onChange={(e) => setT(e.target.value)} autoComplete="off" className="h-11 w-full rounded-xl border border-line bg-ink px-3 text-[16px]" aria-label="Admin token" />
      {err && <p className="text-sm text-danger">{err}</p>}
      <button className={`${btn} h-11 bg-coral px-5 text-white`}>Sign in</button>
    </form>
  );
}

interface Overview {
  live: number; previews: number; in_review: number; developers: number; plays_24h: number; plays_7d: number; rounds_7d: number; ads_7d: number;
  play_seconds_7d: number; unread_messages: number; daily: { day: string; plays: number }[];
  config: { ads: boolean; ads_test: boolean; storage: string; site: string; api: string };
}

function OverviewTab({ token }: { token: string }) {
  const [o, setO] = useState<Overview | null>(null);
  useEffect(() => {
    api<Overview>(token, "/admin/overview").then(setO).catch(() => setO(null));
  }, [token]);
  if (!o) return <div className={`${card} h-40 animate-pulse`} />;
  const max = Math.max(1, ...o.daily.map((d) => d.plays));
  const checks: [boolean, string, string][] = [
    [ADS_ON, "AdSense on the site", "Set NEXT_PUBLIC_ADSENSE_CLIENT on rally-web (ca-pub-…), then redeploy."],
    [o.config.ads, "Ads inside creator games", "Set ADSENSE_CLIENT on rally-api (same ca-pub-… id) and add the API domain to your AdSense sites."],
    [!!(AD_SLOTS.home && AD_SLOTS.game), "Display ad units", "Create responsive display units in AdSense and set NEXT_PUBLIC_AD_SLOT_HOME / _GAME / _LIST."],
    [!o.config.ads_test, "Real ads (not test mode)", "Remove ADSENSE_TEST from rally-api when you go live."],
    [!SITE_URL.includes("railway.app"), "Custom domain", "Attach your own domain in Railway and set NEXT_PUBLIC_SITE_URL / PUBLIC_SITE_URL to it."],
    [o.live >= 20, "At least 20 listed games", "AdSense and players both reward a fuller catalog. Approve creator games or add partner games."],
  ];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          ["Plays, 24h", o.plays_24h], ["Plays, 7 days", o.plays_7d], ["Rounds, 7 days", o.rounds_7d], ["Game ad breaks, 7 days", o.ads_7d],
          ["Listed games", o.live], ["Previews", o.previews], ["Waiting for review", o.in_review], ["Unread messages", o.unread_messages],
        ].map(([k, v]) => (
          <div key={k as string} className={card}>
            <div className="text-xs text-muted">{k}</div>
            <div className="mt-1 font-display text-3xl font-bold tabular-nums">{Number(v).toLocaleString("en-US")}</div>
          </div>
        ))}
      </div>
      <div className={card}>
        <h2 className="font-display text-lg font-bold">Plays per day, last 14 days</h2>
        <div className="mt-4 flex h-40 items-end gap-1.5">
          {o.daily.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-1" title={`${d.day}: ${d.plays}`}>
              <span className="text-[10px] text-muted">{d.plays || ""}</span>
              <div className="w-full rounded-t bg-teal/80" style={{ height: `${Math.max(2, (d.plays / max) * 100)}%` }} />
              <span className="text-[10px] text-muted">{d.day.slice(8)}</span>
            </div>
          ))}
        </div>
      </div>
      <div className={card}>
        <h2 className="font-display text-lg font-bold">Revenue setup</h2>
        <ul className="mt-3 space-y-3">
          {checks.map(([ok, label, how]) => (
            <li key={label} className="flex gap-3">
              {ok ? <CheckCircle weight="fill" className="mt-0.5 h-5 w-5 shrink-0 text-teal" /> : <WarningCircle weight="fill" className="mt-0.5 h-5 w-5 shrink-0 text-gold" />}
              <div>
                <div className="font-semibold">{label}</div>
                {!ok && <div className="text-sm text-muted">{how}</div>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

interface QueueItem { game_id: string; title: string; genre: string; note: string; preview_url: string; direct_play_url: string }

function ReviewTab({ token }: { token: string }) {
  const [q, setQ] = useState<QueueItem[] | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const load = useCallback(() => api<{ queue: QueueItem[] }>(token, "/admin/queue").then((d) => setQ(d.queue)), [token]);
  useEffect(() => {
    load();
  }, [load]);
  const act = async (id: string, action: "approve" | "reject") => {
    await api(token, `/admin/games/${id}/${action}`, { method: "POST", body: JSON.stringify({ note: "" }) });
    load();
  };
  if (!q) return <div className={`${card} h-40 animate-pulse`} />;
  if (!q.length) return <div className={card}>Nothing waiting for review.</div>;
  return (
    <div className="space-y-4">
      {q.map((g) => (
        <div key={g.game_id} className={card}>
          <div className="flex flex-wrap items-center gap-3">
            <div className="mr-auto">
              <div className="font-display text-lg font-bold">{g.title}</div>
              <div className="text-sm text-muted">{g.genre} · {g.game_id}{g.note ? ` · “${g.note}”` : ""}</div>
            </div>
            <button className={`${btn} border border-line bg-raised`} onClick={() => setOpen(open === g.game_id ? null : g.game_id)}>{open === g.game_id ? "Hide" : "Play here"}</button>
            <a className={`${btn} border border-line bg-raised`} href={g.preview_url} target="_blank" rel="noreferrer"><ArrowSquareOut className="h-4 w-4" /> Open</a>
            <button className={`${btn} bg-teal text-ink`} onClick={() => act(g.game_id, "approve")}>Approve and list</button>
            <button className={`${btn} bg-danger/20 text-danger`} onClick={() => act(g.game_id, "reject")}>Reject</button>
          </div>
          {open === g.game_id && (
            <iframe src={g.direct_play_url} title={g.title} sandbox="allow-scripts allow-same-origin" className="mt-4 aspect-video w-full rounded-xl border border-line bg-black" />
          )}
        </div>
      ))}
    </div>
  );
}

function GamesTab({ token }: { token: string }) {
  const [games, setGames] = useState<ApiGame[] | null>(null);
  const load = useCallback(() => api<{ games: ApiGame[] }>(token, "/admin/games").then((d) => setGames(d.games)), [token]);
  useEffect(() => {
    load();
  }, [load]);
  const post = async (path: string, body: object = {}) => {
    await api(token, path, { method: "POST", body: JSON.stringify(body) });
    load();
  };
  if (!games) return <div className={`${card} h-40 animate-pulse`} />;
  if (!games.length) return <div className={card}>No creator or partner games yet.</div>;
  return (
    <div className="overflow-x-auto rounded-[18px] border border-line">
      <table className="w-full min-w-[760px] text-sm">
        <thead className="bg-raised text-left text-xs uppercase tracking-wider text-muted">
          <tr><th className="p-3">Game</th><th className="p-3">Status</th><th className="p-3">Source</th><th className="p-3 text-right">Plays 7d</th><th className="p-3 text-right">Likes</th><th className="p-3">Actions</th></tr>
        </thead>
        <tbody className="divide-y divide-line">
          {games.map((g) => (
            <tr key={g.id}>
              <td className="p-3"><a className="font-semibold hover:underline" href={`/play/${g.id}/`} target="_blank" rel="noreferrer">{g.title}</a><div className="text-xs text-muted">{g.developer} · {g.genre}</div></td>
              <td className="p-3 capitalize">{g.status.replace("_", " ")}</td>
              <td className="p-3">{g.source}</td>
              <td className="p-3 text-right tabular-nums">{g.plays_7d}</td>
              <td className="p-3 text-right tabular-nums">{g.likes}/{g.dislikes}</td>
              <td className="p-3">
                <div className="flex flex-wrap gap-1.5">
                  <button className={`${btn} border border-line ${g.featured ? "bg-gold/20 text-gold" : "bg-raised"}`} onClick={() => post(`/admin/games/${g.id}/feature`, { featured: !g.featured })}>
                    <Star weight={g.featured ? "fill" : "regular"} className="h-4 w-4" /> {g.featured ? "Featured" : "Feature"}
                  </button>
                  {g.status !== "live" ? (
                    <button className={`${btn} bg-teal text-ink`} onClick={() => post(`/admin/games/${g.id}/approve`)}>List</button>
                  ) : (
                    <button className={`${btn} border border-line bg-raised`} onClick={() => post(`/admin/games/${g.id}/unlist`)}>Unlist</button>
                  )}
                  <button className={`${btn} bg-danger/20 text-danger`} onClick={() => confirm(`Remove ${g.title}? Its links stop working.`) && post(`/admin/games/${g.id}/remove`)}>Remove</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AddTab({ token }: { token: string }) {
  const [f, setF] = useState({ title: "", description: "", genre: "action", embed_url: "", thumb_url: "", developer_name: "", minutes: "5", multiplayer: "solo" });
  const [msg, setMsg] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });
  const input = "h-11 w-full rounded-xl border border-line bg-ink px-3 text-[16px]";
  return (
    <form
      className={`${card} max-w-2xl space-y-3`}
      onSubmit={async (e) => {
        e.preventDefault();
        setMsg("");
        try {
          const g = await api<ApiGame>(token, "/admin/external", { method: "POST", body: JSON.stringify({ ...f, minutes: Number(f.minutes) }) });
          setMsg(`Added and listed: ${g.title}. It appears on the site within a minute.`);
          setF({ ...f, title: "", description: "", embed_url: "", thumb_url: "" });
        } catch (err) {
          setMsg(err instanceof Error ? err.message : "Failed.");
        }
      }}
    >
      <h2 className="font-display text-lg font-bold">Add a partner game by embed URL</h2>
      <p className="text-sm text-muted">For games hosted elsewhere, such as GameDistribution, GamePix or your own server. Paste the game&apos;s embed (iframe) URL. Partner games show their own ads.</p>
      <input className={input} placeholder="Title" required value={f.title} onChange={set("title")} />
      <textarea className={`${input} h-24 py-2`} placeholder="Description (10-600 characters)" required value={f.description} onChange={set("description")} />
      <input className={input} placeholder="Embed URL (https://…)" required value={f.embed_url} onChange={set("embed_url")} />
      <input className={input} placeholder="Thumbnail image URL (optional, https://…)" value={f.thumb_url} onChange={set("thumb_url")} />
      <div className="grid gap-3 sm:grid-cols-3">
        <select className={input} value={f.genre} onChange={set("genre")} aria-label="Genre">{GENRES.map((g) => <option key={g.key} value={g.key}>{g.label}</option>)}</select>
        <select className={input} value={f.multiplayer} onChange={set("multiplayer")} aria-label="Players"><option value="solo">Solo</option><option value="co-op">Co-op</option><option value="versus">Versus</option></select>
        <input className={input} type="number" min={1} max={120} value={f.minutes} onChange={set("minutes")} aria-label="Session minutes" />
      </div>
      <input className={input} placeholder="Developer or partner name" value={f.developer_name} onChange={set("developer_name")} />
      {msg && <p className="text-sm">{msg}</p>}
      <button className={`${btn} h-11 bg-coral px-5 text-white`}>Add game</button>
    </form>
  );
}

interface Message { id: number; topic: string; name: string; email: string; body: string; handled: boolean; created_at: string }
function InboxTab({ token }: { token: string }) {
  const [m, setM] = useState<Message[] | null>(null);
  const load = useCallback(() => api<{ messages: Message[] }>(token, "/admin/messages").then((d) => setM(d.messages)), [token]);
  useEffect(() => {
    load();
  }, [load]);
  if (!m) return <div className={`${card} h-40 animate-pulse`} />;
  if (!m.length) return <div className={card}>No messages yet.</div>;
  return (
    <div className="space-y-3">
      {m.map((x) => (
        <div key={x.id} className={`${card} ${x.handled ? "opacity-60" : ""}`}>
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-raised px-2 py-0.5 text-xs font-semibold capitalize">{x.topic}</span>
            <span className="font-semibold">{x.name}</span>
            <a className="text-teal hover:underline" href={`mailto:${x.email}`}>{x.email}</a>
            <span className="ml-auto text-xs text-muted">{new Date(x.created_at).toLocaleString()}</span>
          </div>
          <p className="mt-2 whitespace-pre-wrap text-[15px]">{x.body}</p>
          {!x.handled && (
            <button className={`${btn} mt-3 border border-line bg-raised`} onClick={async () => { await api(token, `/admin/messages/${x.id}/handled`, { method: "POST" }); load(); }}>
              Mark handled
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

interface Payouts { month: string; revenue: number; total_ad_impressions: number; rows: { game_id: string; title: string; developer: string; ad_impressions: number; revenue: number; payout: number }[] }
function PayoutsTab({ token }: { token: string }) {
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [revenue, setRevenue] = useState("");
  const [p, setP] = useState<Payouts | null>(null);
  const [err, setErr] = useState("");
  return (
    <div className="space-y-4">
      <form
        className={`${card} flex flex-wrap items-end gap-3`}
        onSubmit={async (e) => {
          e.preventDefault();
          setErr("");
          try {
            setP(await api<Payouts>(token, `/admin/payouts?month=${month}&revenue=${Number(revenue) || 0}`));
          } catch (x) {
            setErr(x instanceof Error ? x.message : "Failed");
          }
        }}
      >
        <label className="text-sm"><span className="mb-1 block font-semibold">Month</span><input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className="h-11 rounded-xl border border-line bg-ink px-3" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Game ad revenue that month (from AdSense)</span><input inputMode="decimal" value={revenue} onChange={(e) => setRevenue(e.target.value)} placeholder="e.g. 1250.00" className="h-11 rounded-xl border border-line bg-ink px-3" /></label>
        <button className={`${btn} h-11 bg-coral px-5 text-white`}>Calculate</button>
        {err && <p className="w-full text-sm text-danger">{err}</p>}
      </form>
      {p && (
        <div className="overflow-x-auto rounded-[18px] border border-line">
          <table className="w-full min-w-[640px] text-sm">
            <thead className="bg-raised text-left text-xs uppercase tracking-wider text-muted">
              <tr><th className="p-3">Game</th><th className="p-3">Developer</th><th className="p-3 text-right">Ad breaks</th><th className="p-3 text-right">Revenue</th><th className="p-3 text-right">Creator payout (70%)</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {p.rows.length ? p.rows.map((r) => (
                <tr key={r.game_id}><td className="p-3">{r.title}</td><td className="p-3">{r.developer}</td><td className="p-3 text-right tabular-nums">{r.ad_impressions}</td><td className="p-3 text-right tabular-nums">{r.revenue.toFixed(2)}</td><td className="p-3 text-right font-semibold tabular-nums">{r.payout.toFixed(2)}</td></tr>
              )) : <tr><td className="p-3 text-muted" colSpan={5}>No game ad breaks recorded for {p.month}.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <p className="text-sm text-muted">Revenue is split by in-game ad breaks recorded per game. Rally Originals keep 100%. Pay creators whose payout reaches €50.</p>
    </div>
  );
}

export default function Admin() {
  const [token, setToken] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("overview");
  useEffect(() => {
    setToken(sessionStorage.getItem(TOKEN_KEY));
  }, []);
  if (!API_URL) return <div className={card}>NEXT_PUBLIC_API_URL is not set.</div>;
  if (!token) return <Login onToken={setToken} />;
  const tabs: [Tab, string][] = [["overview", "Overview"], ["review", "Review queue"], ["games", "Games"], ["add", "Add partner game"], ["inbox", "Inbox"], ["payouts", "Payouts"]];
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2">
        <h1 className="mr-auto font-display text-3xl font-bold">Admin</h1>
        <button className={`${btn} border border-line bg-raised`} onClick={() => { sessionStorage.removeItem(TOKEN_KEY); setToken(null); }}>
          <SignOut className="h-4 w-4" /> Sign out
        </button>
      </div>
      <div className="no-scrollbar flex gap-1 overflow-x-auto rounded-full border border-line bg-surface p-1">
        {tabs.map(([k, l]) => (
          <button key={k} onClick={() => setTab(k)} className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${tab === k ? "bg-raised text-text" : "text-muted hover:text-text"}`}>{l}</button>
        ))}
      </div>
      {tab === "overview" && <OverviewTab token={token} />}
      {tab === "review" && <ReviewTab token={token} />}
      {tab === "games" && <GamesTab token={token} />}
      {tab === "add" && <AddTab token={token} />}
      {tab === "inbox" && <InboxTab token={token} />}
      {tab === "payouts" && <PayoutsTab token={token} />}
    </div>
  );
}
