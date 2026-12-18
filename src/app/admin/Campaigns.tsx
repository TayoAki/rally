"use client";

/* eslint-disable @next/next/no-img-element -- previews of uploaded creatives */
import { useCallback, useEffect, useState } from "react";
import { Plus, Copy, Check, UploadSimple, ArrowSquareOut, Users } from "@phosphor-icons/react/dist/ssr";
import { API_URL, SITE_URL } from "@/lib/site";
import { ORIGINAL_SLUGS, originalBase, type ApiGame } from "@/lib/catalog";
import { gameHref } from "@/lib/promos";
import { api, btn, card } from "./shared";

type CType = "takeover" | "tournament" | "branded_game" | "sponsored_card";
interface Campaign {
  id: string; advertiser: string; name: string; type: CType; status: string; phase: string; start_at: string; end_at: string;
  headline: string; body: string; cta_label: string; click_url: string; image_url: string; image_mobile_url: string; logo_url: string;
  brand_color: string; game_id: string | null; exclusive: boolean; slug: string | null; prize: string; rules: string; winners: number;
  booked_cents: number; notes: string; report_token: string; impressions: number; clicks: number; entrants: number;
}
const TYPES: [CType, string, string][] = [
  ["takeover", "Home page takeover", "Full-width creative at the top of the home page."],
  ["tournament", "Sponsored tournament", "Free-to-enter competition on one game, with its own page."],
  ["branded_game", "Branded game", "“Presented by” on a game's page plus a home page feature."],
  ["sponsored_card", "Sponsored card", "Native card among the popular games."],
];
const typeLabel = (t: string) => TYPES.find((x) => x[0] === t)?.[1] ?? t;

const toLocal = (iso: string) => {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const blank = () => {
  const start = new Date(Date.now() + 864e5);
  start.setHours(9, 0, 0, 0);
  return {
    type: "tournament" as CType, status: "draft", advertiser: "", name: "", start_at: toLocal(start.toISOString()),
    end_at: toLocal(new Date(start.getTime() + 7 * 864e5).toISOString()), headline: "", body: "", cta_label: "", click_url: "",
    image_url: "", image_mobile_url: "", logo_url: "", brand_color: "#ffc23d", game_id: "", exclusive: false, slug: "", prize: "",
    rules: "", winners: 3, booked: "", notes: "",
  };
};
type Form = ReturnType<typeof blank>;

function Upload({ token, label, hint, value, onChange }: { token: string; label: string; hint: string; value: string; onChange: (url: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  return (
    <div className="text-sm">
      <span className="mb-1 block font-semibold">{label} <span className="font-normal text-muted">· {hint}</span></span>
      <div className="flex items-center gap-3">
        {value ? <img src={value} alt="" className="h-14 w-24 rounded-lg border border-line object-cover" /> : <div className="h-14 w-24 rounded-lg border border-dashed border-line" />}
        <label className={`${btn} cursor-pointer border border-line bg-raised`}>
          <UploadSimple className="h-4 w-4" /> {busy ? "Uploading…" : value ? "Replace" : "Upload"}
          <input type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="sr-only" disabled={busy}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              setBusy(true);
              setErr("");
              try {
                const r = await fetch(`${API_URL}/admin/assets`, { method: "POST", headers: { "x-admin-token": token }, body: f });
                const d = await r.json().catch(() => ({}));
                if (!r.ok) throw new Error(d.error || "Upload failed");
                onChange(d.url);
              } catch (x) {
                setErr(x instanceof Error ? x.message : "Upload failed");
              } finally {
                setBusy(false);
              }
            }} />
        </label>
        {value && <button type="button" className="text-xs text-muted underline" onClick={() => onChange("")}>Remove</button>}
      </div>
      {err && <p className="mt-1 text-danger">{err}</p>}
    </div>
  );
}

function Editor({ token, games, initial, editingId, onDone }: { token: string; games: { id: string; title: string }[]; initial: Form; editingId: string | null; onDone: () => void }) {
  const [f, setF] = useState<Form>(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((x) => ({ ...x, [k]: v }));
  const inp = "h-11 w-full rounded-xl border border-line bg-ink px-3 text-[16px]";
  const t = f.type;
  const needsLink = t === "takeover" || t === "sponsored_card";
  const save = async (status?: string) => {
    setBusy(true);
    setErr("");
    try {
      const body = {
        ...f, status: status ?? f.status, start_at: new Date(f.start_at).toISOString(), end_at: new Date(f.end_at).toISOString(),
        booked_cents: Math.round((Number(String(f.booked).replace(/[^0-9.]/g, "")) || 0) * 100), game_id: f.game_id || null,
      };
      await api(token, editingId ? `/admin/campaigns/${editingId}` : "/admin/campaigns", { method: "POST", body: JSON.stringify(body) });
      onDone();
    } catch (x) {
      setErr(x instanceof Error ? x.message : "Could not save");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className={`${card} space-y-5`}>
      <h2 className="font-display text-xl font-bold">{editingId ? "Edit campaign" : "New campaign"}</h2>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {TYPES.map(([k, l, d]) => (
          <button type="button" key={k} onClick={() => set("type", k)} disabled={!!editingId && k !== t}
            className={`rounded-xl border p-3 text-left transition disabled:opacity-40 ${t === k ? "border-teal bg-teal/10" : "border-line bg-raised hover:border-white/25"}`}>
            <div className="font-semibold">{l}</div>
            <div className="text-xs text-muted">{d}</div>
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-semibold">Advertiser</span><input className={inp} value={f.advertiser} onChange={(e) => set("advertiser", e.target.value)} /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Campaign name (internal)</span><input className={inp} value={f.name} onChange={(e) => set("name", e.target.value)} /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Starts (your time)</span><input type="datetime-local" className={inp} value={f.start_at} onChange={(e) => set("start_at", e.target.value)} /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Ends (your time)</span><input type="datetime-local" className={inp} value={f.end_at} onChange={(e) => set("end_at", e.target.value)} /></label>
        {(t === "tournament" || t === "branded_game") && (
          <label className="text-sm"><span className="mb-1 block font-semibold">Game</span>
            <select className={inp} value={f.game_id} onChange={(e) => set("game_id", e.target.value)}>
              <option value="">Choose a game…</option>
              {games.map((g) => <option key={g.id} value={g.id}>{g.title}</option>)}
            </select>
          </label>
        )}
        {t === "tournament" && (
          <label className="text-sm"><span className="mb-1 block font-semibold">Web address</span>
            <div className="flex items-center gap-1"><span className="text-muted">/t/</span><input className={inp} value={f.slug} onChange={(e) => set("slug", e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} placeholder="summer-cup" /></div>
          </label>
        )}
        <label className="text-sm md:col-span-2"><span className="mb-1 block font-semibold">Headline {t === "sponsored_card" ? "(on the card)" : ""}</span><input className={inp} maxLength={120} value={f.headline} onChange={(e) => set("headline", e.target.value)} /></label>
        {t !== "sponsored_card" && (
          <label className="text-sm md:col-span-2"><span className="mb-1 block font-semibold">Short description</span><textarea className={`${inp} h-20 py-2`} maxLength={400} value={f.body} onChange={(e) => set("body", e.target.value)} /></label>
        )}
        {t === "tournament" && (
          <>
            <label className="text-sm md:col-span-2"><span className="mb-1 block font-semibold">Prize</span><input className={inp} maxLength={400} value={f.prize} onChange={(e) => set("prize", e.target.value)} placeholder="1st: $100 gift card. 2nd and 3rd: brand prize packs." /></label>
            <label className="text-sm"><span className="mb-1 block font-semibold">Number of winners</span><input type="number" min={1} max={100} className={inp} value={f.winners} onChange={(e) => set("winners", Number(e.target.value))} /></label>
            <label className="text-sm md:col-span-2"><span className="mb-1 block font-semibold">Extra rules from the sponsor (optional)</span><textarea className={`${inp} h-20 py-2`} maxLength={6000} value={f.rules} onChange={(e) => set("rules", e.target.value)} placeholder="Standard official rules are added automatically." /></label>
          </>
        )}
        <label className="text-sm"><span className="mb-1 block font-semibold">Click-through link {needsLink ? "" : "(optional)"}</span><input className={inp} value={f.click_url} onChange={(e) => set("click_url", e.target.value)} placeholder="https://brand.com/landing?utm_source=rally" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Button text</span><input className={inp} maxLength={30} value={f.cta_label} onChange={(e) => set("cta_label", e.target.value)} placeholder="Shop now" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Brand color</span>
          <div className="flex items-center gap-2"><input type="color" className="h-11 w-14 rounded-lg border border-line bg-ink" value={f.brand_color || "#ffc23d"} onChange={(e) => set("brand_color", e.target.value)} /><span className="text-muted">{f.brand_color}</span></div>
        </label>
        {t === "takeover" && (
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-teal" checked={f.exclusive} onChange={(e) => set("exclusive", e.target.checked)} /> Exclusive: hide other ads on the home page while it runs</label>
        )}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {t !== "branded_game" && <Upload token={token} label={t === "sponsored_card" ? "Card image" : "Main image"} hint={t === "sponsored_card" ? "800×600" : "1600×500"} value={f.image_url} onChange={(v) => set("image_url", v)} />}
        {t === "takeover" && <Upload token={token} label="Mobile image" hint="800×600, optional" value={f.image_mobile_url} onChange={(v) => set("image_mobile_url", v)} />}
        {t !== "sponsored_card" && <Upload token={token} label="Logo" hint="256×256" value={f.logo_url} onChange={(v) => set("logo_url", v)} />}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-semibold">Booked value, $ (internal)</span><input className={inp} inputMode="decimal" value={f.booked} onChange={(e) => set("booked", e.target.value)} /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Notes (internal)</span><input className={inp} value={f.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Contact, invoice number, terms" /></label>
      </div>
      {err && <p className="text-sm text-danger">{err}</p>}
      <div className="flex flex-wrap gap-2">
        <button disabled={busy} onClick={() => save("active")} className={`${btn} h-11 bg-coral px-5 text-white`}>{f.status === "active" ? "Save" : "Save and schedule"}</button>
        {f.status !== "active" && <button disabled={busy} onClick={() => save("draft")} className={`${btn} h-11 border border-line bg-raised px-5`}>Save as draft</button>}
        <button onClick={onDone} className={`${btn} h-11 px-5 text-muted`}>Cancel</button>
      </div>
      <p className="text-xs text-muted">Scheduled campaigns go live automatically at the start time and stop at the end. Changes appear on the site within a minute.</p>
    </div>
  );
}

interface Entrant { name: string; email: string | null; rank: number | null; score: number | null; rounds: number; created_at: string }
function Entrants({ token, c, onClose }: { token: string; c: Campaign; onClose: () => void }) {
  const [d, setD] = useState<{ winners: number; entrants: Entrant[] } | null>(null);
  useEffect(() => {
    api<{ winners: number; entrants: Entrant[] }>(token, `/admin/campaigns/${c.id}/entrants`).then(setD).catch(() => setD({ winners: 0, entrants: [] }));
  }, [token, c.id]);
  const csv = () => {
    if (!d) return;
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["rank", "name", "email", "best_score", "rounds", "entered_at"], ...d.entrants.map((e) => [e.rank ?? "", e.name, e.email ?? "", e.score ?? "", e.rounds, e.created_at])];
    const blob = new Blob([rows.map((r) => r.map(esc).join(",")).join("\n")], { type: "text/csv" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${c.slug || c.id}-entrants.csv`;
    a.click();
  };
  return (
    <div className={`${card} space-y-3`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="mr-auto font-display text-lg font-bold">Entrants · {c.name}</h2>
        <button className={`${btn} border border-line bg-raised`} onClick={csv}>Download CSV</button>
        <button className={`${btn} text-muted`} onClick={onClose}>Close</button>
      </div>
      {!d ? <div className="h-24 animate-pulse rounded-xl bg-raised" /> : d.entrants.length ? (
        <div className="overflow-x-auto"><table className="w-full min-w-[560px] text-sm">
          <thead className="text-left text-xs uppercase tracking-wider text-muted"><tr><th className="py-1">Rank</th><th>Name</th><th>Email</th><th className="text-right">Best</th><th className="text-right">Rounds</th></tr></thead>
          <tbody className="divide-y divide-line">
            {d.entrants.map((e) => (
              <tr key={e.name} className={e.rank && e.rank <= d.winners ? "text-gold" : ""}>
                <td className="py-2">{e.rank ?? "–"}</td><td>{e.name}</td><td>{e.email ?? <span className="text-muted">deleted</span>}</td>
                <td className="text-right tabular-nums">{e.score ?? "–"}</td><td className="text-right tabular-nums">{e.rounds}</td>
              </tr>
            ))}
          </tbody>
        </table></div>
      ) : <p className="text-muted">No entrants yet.</p>}
      <p className="text-xs text-muted">Before awarding prizes, check winners&apos; play looks legitimate (rounds, score jumps). Emails are deleted automatically 90 days after the end.</p>
    </div>
  );
}

export function CampaignsTab({ token }: { token: string }) {
  const [list, setList] = useState<Campaign[] | null>(null);
  const [games, setGames] = useState<{ id: string; title: string }[]>([]);
  const [editing, setEditing] = useState<{ id: string | null; form: Form } | null>(null);
  const [showEntrants, setShowEntrants] = useState<Campaign | null>(null);
  const [copied, setCopied] = useState("");
  const load = useCallback(() => api<{ campaigns: Campaign[] }>(token, "/admin/campaigns").then((d) => setList(d.campaigns)), [token]);
  useEffect(() => {
    load();
    api<{ games: ApiGame[] }>(token, "/admin/games").then((d) => {
      const originals = ORIGINAL_SLUGS.map((s) => ({ id: `o-${s}`, title: `${originalBase(s)?.title ?? s} (Original)` }));
      setGames([...originals, ...d.games.filter((g) => g.status === "live").map((g) => ({ id: g.id, title: g.title }))]);
    }).catch(() => {});
  }, [load, token]);

  const edit = (c: Campaign) => setEditing({
    id: c.id,
    form: {
      type: c.type, status: c.status, advertiser: c.advertiser, name: c.name, start_at: toLocal(c.start_at), end_at: toLocal(c.end_at),
      headline: c.headline, body: c.body, cta_label: c.cta_label, click_url: c.click_url, image_url: c.image_url, image_mobile_url: c.image_mobile_url,
      logo_url: c.logo_url, brand_color: c.brand_color || "#ffc23d", game_id: c.game_id ?? "", exclusive: c.exclusive, slug: c.slug ?? "",
      prize: c.prize, rules: c.rules, winners: c.winners, booked: c.booked_cents ? String(c.booked_cents / 100) : "", notes: c.notes,
    },
  });
  const status = async (c: Campaign, s: string) => {
    await api(token, `/admin/campaigns/${c.id}/status`, { method: "POST", body: JSON.stringify({ status: s }) });
    load();
  };
  const copy = async (c: Campaign) => {
    await navigator.clipboard.writeText(`${SITE_URL}/report/${c.report_token}/`);
    setCopied(c.id);
    setTimeout(() => setCopied(""), 1500);
  };
  const where = (c: Campaign) => (c.type === "tournament" ? `/t/${c.slug}/` : c.type === "branded_game" ? gameHref(c.game_id) : "/");

  if (editing) return <Editor token={token} games={games} initial={editing.form} editingId={editing.id} onDone={() => { setEditing(null); load(); }} />;
  if (showEntrants) return <Entrants token={token} c={showEntrants} onClose={() => setShowEntrants(null)} />;
  if (!list) return <div className={`${card} h-40 animate-pulse`} />;

  const live = list.filter((c) => c.status === "active" && c.phase === "live");
  const booked = list.filter((c) => c.status !== "deleted").reduce((a, c) => a + c.booked_cents, 0);
  const statusPill = (c: Campaign) => {
    const s = c.status !== "active" ? c.status : c.phase === "live" ? "live" : c.phase === "upcoming" ? "scheduled" : "finished";
    const color = s === "live" ? "bg-teal/15 text-teal" : s === "scheduled" ? "bg-violet/15 text-violet" : s === "paused" ? "bg-gold/15 text-gold" : "bg-raised text-muted";
    return <span className={`rounded-full px-2 py-0.5 text-xs font-semibold capitalize ${color}`}>{s}</span>;
  };
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto text-sm text-muted">{live.length} live · {list.length} total · ${(booked / 100).toLocaleString("en-US")} booked</div>
        <button className={`${btn} h-10 bg-coral px-4 text-white`} onClick={() => setEditing({ id: null, form: blank() })}><Plus weight="bold" className="h-4 w-4" /> New campaign</button>
      </div>
      {list.length ? (
        <div className="overflow-x-auto rounded-[18px] border border-line">
          <table className="w-full min-w-[900px] text-sm">
            <thead className="bg-raised text-left text-xs uppercase tracking-wider text-muted">
              <tr><th className="p-3">Campaign</th><th className="p-3">Type</th><th className="p-3">Status</th><th className="p-3">Dates</th><th className="p-3 text-right">Impr.</th><th className="p-3 text-right">Clicks</th><th className="p-3 text-right">CTR</th><th className="p-3">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {list.map((c) => (
                <tr key={c.id}>
                  <td className="p-3"><div className="font-semibold">{c.name}</div><div className="text-xs text-muted">{c.advertiser}</div></td>
                  <td className="p-3">{typeLabel(c.type)}{c.type === "tournament" && <div className="text-xs text-muted">{c.entrants} entrants</div>}</td>
                  <td className="p-3">{statusPill(c)}</td>
                  <td className="p-3 text-xs text-muted">{new Date(c.start_at).toLocaleString()}<br />→ {new Date(c.end_at).toLocaleString()}</td>
                  <td className="p-3 text-right tabular-nums">{c.impressions.toLocaleString("en-US")}</td>
                  <td className="p-3 text-right tabular-nums">{c.clicks.toLocaleString("en-US")}</td>
                  <td className="p-3 text-right tabular-nums">{c.impressions ? `${((c.clicks / c.impressions) * 100).toFixed(2)}%` : "–"}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-1.5">
                      <button className={`${btn} border border-line bg-raised`} onClick={() => edit(c)}>Edit</button>
                      {c.status === "active" ? (
                        <button className={`${btn} border border-line bg-raised`} onClick={() => status(c, "paused")}>Pause</button>
                      ) : (
                        <button className={`${btn} bg-teal text-ink`} onClick={() => status(c, "active")}>{c.status === "paused" ? "Resume" : "Schedule"}</button>
                      )}
                      <button className={`${btn} border border-line bg-raised`} onClick={() => copy(c)} title="Copy the advertiser's report link">
                        {copied === c.id ? <Check className="h-4 w-4 text-teal" /> : <Copy className="h-4 w-4" />} Report link
                      </button>
                      {c.type === "tournament" && <button className={`${btn} border border-line bg-raised`} onClick={() => setShowEntrants(c)}><Users className="h-4 w-4" /> Entrants</button>}
                      <a className={`${btn} border border-line bg-raised`} href={where(c)} target="_blank" rel="noreferrer"><ArrowSquareOut className="h-4 w-4" /></a>
                      <button className={`${btn} text-danger`} onClick={() => confirm(`Delete ${c.name}? It comes off the site and out of this list.`) && status(c, "deleted")}>Delete</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className={card}>
          <h2 className="font-display text-lg font-bold">No campaigns yet</h2>
          <p className="mt-1 text-sm text-muted">When a brand books with you, create the campaign here: upload their creative, set the dates, and send them the report link.</p>
        </div>
      )}
    </div>
  );
}
