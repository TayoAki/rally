"use client";

import { useState } from "react";
import { Sparkle, Copy, Check } from "@phosphor-icons/react/dist/ssr";
import { API_URL } from "@/lib/creators";

const STEPS = [
  ["Connect Rally Publish", "Add the MCP server below to Claude as a custom connector, or to Claude Code with one command."],
  ["Ask Claude for a game", "\"Make me a neon breakout game and publish it on Rally.\" Claude reads Rally's guide, builds the game and runs the checks."],
  ["Play the preview link", "It goes live instantly as an unlisted preview you can share. Players earn XP and set scores."],
  ["Request a listing", "When it's ready, Claude asks for a spot in the public catalog. A human reviews it first."],
];

export function PublishWithClaude() {
  const url = `${API_URL || "https://<rally-api>"}/mcp`;
  const cli = `claude mcp add --transport http rally ${url}`;
  const [copied, setCopied] = useState<string | null>(null);
  const copy = async (t: string) => {
    try {
      await navigator.clipboard.writeText(t);
    } catch {
      /* clipboard blocked */
    }
    setCopied(t);
    setTimeout(() => setCopied(null), 1800);
  };
  const Field = ({ label, value }: { label: string; value: string }) => (
    <div>
      <div className="mb-1 text-xs font-semibold uppercase tracking-wider text-muted">{label}</div>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-ink/70 p-1.5 pl-3">
        <code className="min-w-0 flex-1 overflow-x-auto whitespace-nowrap text-[13px] text-teal no-scrollbar">{value}</code>
        <button onClick={() => copy(value)} aria-label={`Copy ${label}`} className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-raised px-3 text-xs font-semibold text-muted hover:text-text">
          {copied === value ? <Check weight="bold" className="h-4 w-4 text-teal" /> : <Copy weight="bold" className="h-4 w-4" />}
          {copied === value ? "Copied" : "Copy"}
        </button>
      </div>
    </div>
  );
  return (
    <section id="publish-with-claude" className="scroll-mt-20 rounded-[22px] border border-coral/30 bg-surface p-6 md:p-8">
      <div className="flex items-center gap-2 text-[13px] font-semibold text-coral">
        <Sparkle weight="fill" className="h-4 w-4" /> Rally Publish MCP
      </div>
      <h2 className="mt-1 font-display text-2xl font-bold md:text-3xl">Build a game with Claude. It&apos;s on Rally a minute later.</h2>
      <p className="mt-2 max-w-2xl text-[15px] leading-6 text-muted">
        Rally Publish is an MCP server. Once it is connected, Claude can check your build, publish it as a shareable preview, ship updates and read your stats, without you touching a dashboard.
      </p>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Field label="MCP server URL (Claude: Customize → Connectors → Add custom connector)" value={url} />
        <Field label="Claude Code" value={cli} />
      </div>
      <ol className="mt-6 grid gap-3 md:grid-cols-4">
        {STEPS.map(([t, b], i) => (
          <li key={t} className="rounded-[14px] border border-line bg-ink/50 p-4">
            <div className="font-display text-2xl font-bold text-coral">{i + 1}</div>
            <div className="mt-1 font-semibold">{t}</div>
            <p className="mt-1 text-sm leading-6 text-muted">{b}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
