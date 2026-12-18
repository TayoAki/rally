"use client";

import { useCallback, useEffect, useState } from "react";
import { CheckCircle, Trophy } from "@phosphor-icons/react/dist/ssr";
import { API_URL } from "@/lib/site";
import { setName, usePlayer } from "@/lib/store";
import type { TournamentData } from "@/lib/api";

/** Join form and live standings. Scores count from the browser you entered with (your player id lives there). */
export function TournamentClient({ slug, initial }: { slug: string; initial: TournamentData }) {
  const p = usePlayer();
  const [data, setData] = useState(initial);
  const [form, setForm] = useState({ name: "", email: "", agree: false });
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");
  const t = data.tournament;

  const refresh = useCallback(async () => {
    if (!p.voter) return;
    try {
      const r = await fetch(`${API_URL}/api/tournaments/${slug}?pid=${p.voter}`);
      if (r.ok) setData(await r.json());
    } catch {
      /* keep last */
    }
  }, [slug, p.voter]);

  useEffect(() => {
    refresh();
    const iv = setInterval(refresh, 20_000);
    return () => clearInterval(iv);
  }, [refresh]);
  useEffect(() => {
    if (p.name) setForm((f) => (f.name ? f : { ...f, name: p.name }));
  }, [p.name]);

  const join = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const r = await fetch(`${API_URL}/api/tournaments/${slug}/join`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ pid: p.voter, ...form }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not enter you.");
      if (!p.name) setName(form.name.trim());
      setState("idle");
      refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not enter you.");
      setState("error");
    }
  };

  const field = "h-12 w-full rounded-xl border border-line bg-ink px-3 text-[16px] focus:border-teal/60 focus:outline-none";
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div className="rounded-[18px] border border-line bg-surface p-6">
        {t.phase === "ended" ? (
          <>
            <h2 className="font-display text-xl font-bold">This tournament has ended</h2>
            <p className="mt-1 text-muted">Final standings are on the right. Winners are contacted by email.</p>
          </>
        ) : data.me ? (
          <>
            <h2 className="flex items-center gap-2 font-display text-xl font-bold text-teal"><CheckCircle weight="fill" className="h-6 w-6" /> You&apos;re in, {data.me.name}</h2>
            <p className="mt-2 text-muted">
              {t.phase === "upcoming" ? "Come back when it starts. " : data.me.rank ? `You're currently #${data.me.rank}. ` : "Finish a round to get on the board. "}
              Your best single round between the start and end counts. Play in this browser so your scores are linked to your entry.
            </p>
          </>
        ) : (
          <form onSubmit={join} className="space-y-4">
            <h2 className="font-display text-xl font-bold">Enter for free</h2>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold">Player name (shown on the leaderboard)</span>
              <input className={field} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} maxLength={20} autoComplete="nickname" />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-semibold">Email (only used to contact you if you win)</span>
              <input className={field} type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="email" />
            </label>
            <label className="flex gap-3 text-sm text-muted">
              <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-teal" checked={form.agree} onChange={(e) => setForm({ ...form, agree: e.target.checked })} />
              <span>I&apos;m 13 or older (with a parent or guardian&apos;s permission if I&apos;m under 18) and I agree to the <a href="#rules" className="text-teal underline">official rules</a>.</span>
            </label>
            {error && <p className="text-sm text-danger">{error}</p>}
            <button disabled={state === "sending" || !p.voter} className="inline-flex h-12 items-center rounded-full bg-coral px-6 font-semibold text-white hover:bg-coral-deep disabled:opacity-50">
              {state === "sending" ? "Entering…" : "Enter tournament"}
            </button>
          </form>
        )}
      </div>
      <div className="rounded-[18px] border border-line bg-surface p-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">{t.phase === "ended" ? "Final standings" : "Live standings"}</h2>
          <span className="text-sm text-muted">{data.entrants} {data.entrants === 1 ? "entrant" : "entrants"}</span>
        </div>
        {data.leaderboard.length ? (
          <ol className="divide-y divide-line">
            {data.leaderboard.slice(0, 20).map((r) => (
              <li key={r.name} className={`flex items-center gap-3 py-2.5 ${data.me?.name === r.name ? "text-teal" : ""}`}>
                <span className={`w-7 text-right font-display font-bold tabular-nums ${r.rank <= t.winners ? "text-gold" : "text-muted"}`}>{r.rank}</span>
                {r.rank <= t.winners && <Trophy weight="fill" className="h-4 w-4 text-gold" />}
                <span className="mr-auto font-semibold">{r.name}</span>
                <span className="font-display font-bold tabular-nums">{r.score.toLocaleString("en-US")}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="text-muted">{t.phase === "upcoming" ? "Scores appear once the tournament starts." : "No scores yet. Be the first on the board."}</p>
        )}
      </div>
    </div>
  );
}
