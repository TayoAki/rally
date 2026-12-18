"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/site";

const TOPICS = [
  ["general", "General question"],
  ["advertise", "Advertising and sponsorships"],
  ["developer", "Publishing a game"],
  ["report", "Report a game or copyright issue"],
  ["privacy", "Privacy request"],
] as const;

export function ContactForm() {
  const [topic, setTopic] = useState("general");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [body, setBody] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const q = new URLSearchParams(location.search);
    const t = q.get("topic");
    if (t && TOPICS.some(([k]) => k === t)) setTopic(t);
    const g = q.get("game");
    if (g) setBody(`About the game "${g.slice(0, 60)}": `);
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      const r = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic, name, email, body }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not send your message.");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
      setState("error");
    }
  };

  if (state === "sent")
    return (
      <div className="rounded-[18px] border border-teal/40 bg-teal/10 p-6">
        <h2 className="font-display text-xl font-bold text-teal">Message received</h2>
        <p className="mt-1 text-muted">Thanks, {name.split(" ")[0]}. We reply to {email} within two business days.</p>
      </div>
    );

  const field = "h-12 w-full rounded-xl border border-line bg-ink px-3 text-[16px] focus:border-teal/60 focus:outline-none";
  return (
    <form onSubmit={submit} className="space-y-4 rounded-[18px] border border-line bg-surface p-6">
      <div>
        <label htmlFor="topic" className="mb-1 block text-sm font-semibold">Topic</label>
        <select id="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
          {TOPICS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-1 block text-sm font-semibold">Name</label>
          <input id="name" required minLength={2} maxLength={80} value={name} onChange={(e) => setName(e.target.value)} className={field} autoComplete="name" />
        </div>
        <div>
          <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
          <input id="email" type="email" required maxLength={120} value={email} onChange={(e) => setEmail(e.target.value)} className={field} autoComplete="email" />
        </div>
      </div>
      <div>
        <label htmlFor="body" className="mb-1 block text-sm font-semibold">Message</label>
        <textarea id="body" required minLength={10} maxLength={4000} rows={6} value={body} onChange={(e) => setBody(e.target.value)} className={`${field} h-auto py-3`} />
      </div>
      {error && <p className="text-sm text-danger" role="alert">{error}</p>}
      <button disabled={state === "sending"} className="inline-flex h-12 items-center rounded-full bg-coral px-6 font-semibold text-white transition hover:bg-coral-deep disabled:opacity-60">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
