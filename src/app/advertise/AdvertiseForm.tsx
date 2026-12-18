"use client";

import { useState } from "react";
import { API_URL } from "@/lib/site";

const FORMATS = ["Home page takeover", "Sponsored tournament", "Branded game", "Sponsored cards", "Not sure yet"];
const BUDGETS = ["Under $1,000", "$1,000 – $5,000", "$5,000 – $20,000", "$20,000+", "Prefer to discuss"];

export function AdvertiseForm() {
  const [f, setF] = useState({ company: "", name: "", email: "", website: "", budget: BUDGETS[4], timing: "", message: "" });
  const [formats, setFormats] = useState<string[]>([]);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    const body = [
      `Company: ${f.company}`, `Website: ${f.website || "-"}`, `Interested in: ${formats.join(", ") || "-"}`,
      `Budget: ${f.budget}`, `Timing: ${f.timing || "-"}`, "", f.message,
    ].join("\n");
    try {
      const r = await fetch(`${API_URL}/api/contact`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ topic: "advertise", name: `${f.name} (${f.company})`, email: f.email, body }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Could not send your brief.");
      setState("sent");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your brief.");
      setState("error");
    }
  };

  if (state === "sent")
    return (
      <div className="rounded-[18px] border border-teal/40 bg-teal/10 p-6">
        <h3 className="font-display text-xl font-bold text-teal">Brief received</h3>
        <p className="mt-1 text-muted">Thanks, {f.name.split(" ")[0]}. We&apos;ll reply to {f.email} within two business days with availability and a proposal.</p>
      </div>
    );

  const field = "h-12 w-full rounded-xl border border-line bg-ink px-3 text-[16px] focus:border-teal/60 focus:outline-none";
  return (
    <form onSubmit={submit} className="space-y-4 rounded-[18px] border border-line bg-surface p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-semibold">Company or brand</span><input className={field} required minLength={2} value={f.company} onChange={set("company")} autoComplete="organization" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Website</span><input className={field} value={f.website} onChange={set("website")} placeholder="https://" inputMode="url" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Your name</span><input className={field} required minLength={2} value={f.name} onChange={set("name")} autoComplete="name" /></label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Work email</span><input className={field} required type="email" value={f.email} onChange={set("email")} autoComplete="email" /></label>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-semibold">What are you interested in?</legend>
        <div className="flex flex-wrap gap-2">
          {FORMATS.map((x) => {
            const on = formats.includes(x);
            return (
              <button type="button" key={x} aria-pressed={on} onClick={() => setFormats(on ? formats.filter((y) => y !== x) : [...formats, x])}
                className={`rounded-full border px-3 py-1.5 text-sm font-semibold transition ${on ? "border-teal bg-teal/15 text-teal" : "border-line bg-raised text-muted hover:text-text"}`}>
                {x}
              </button>
            );
          })}
        </div>
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm"><span className="mb-1 block font-semibold">Budget</span>
          <select className={field} value={f.budget} onChange={set("budget")}>{BUDGETS.map((b) => <option key={b}>{b}</option>)}</select>
        </label>
        <label className="text-sm"><span className="mb-1 block font-semibold">Timing</span><input className={field} value={f.timing} onChange={set("timing")} placeholder="e.g. March, around a launch" /></label>
      </div>
      <label className="block text-sm"><span className="mb-1 block font-semibold">Goals and anything else we should know</span>
        <textarea className={`${field} h-32 py-2`} required minLength={10} value={f.message} onChange={set("message")} placeholder="Who you want to reach, what a great result looks like, any must-haves." />
      </label>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button disabled={state === "sending"} className="inline-flex h-12 items-center rounded-full bg-coral px-6 font-semibold text-white hover:bg-coral-deep disabled:opacity-50">
        {state === "sending" ? "Sending…" : "Send brief"}
      </button>
    </form>
  );
}
