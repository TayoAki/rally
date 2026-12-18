"use client";

import Link, { PREVIEW, toHash } from "@/components/AppLink";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  House, ClockCounterClockwise, Sparkle, TrendUp, ArrowsClockwise, GameController, Users, Trophy,
  MagnifyingGlass, List, X, Fire, Timer, FloppyDisk, Code, Lightning,
} from "@phosphor-icons/react/dist/ssr";
import { GAMES, GENRES } from "@/lib/catalog";
import { level, streak, usePlayer, useToast } from "@/lib/store";
import { ICONS } from "./GameArt";

const MAIN = [
  { href: "/", label: "Home", icon: House },
  { href: "/me/", label: "Recently played", icon: ClockCounterClockwise },
  { href: "/#new", label: "New", icon: Sparkle },
  { href: "/#trending", label: "Trending", icon: TrendUp },
  { href: "/#updated", label: "Updated", icon: ArrowsClockwise },
  { href: "/#originals", label: "Rally Originals", icon: GameController },
  { href: "/#friends", label: "Multiplayer", icon: Users },
  { href: "/#season", label: "Leaderboards", icon: Trophy },
];
const INTENT = [
  { href: "/#friends", label: "Play with friends", icon: Users },
  { href: "/#ten", label: "10-minute games", icon: Timer },
  { href: "/#saves", label: "Saves progress", icon: FloppyDisk },
];

function Logo() {
  return (
    <Link href="/" className="flex items-center gap-1 font-display text-[22px] font-bold tracking-tight">
      rally<span className="mt-2 h-2 w-2 rounded-full bg-coral" />
    </Link>
  );
}

function Search() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const results = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return [];
    return GAMES.filter((g) => `${g.title} ${g.genre} ${g.developer} ${g.multiplayer}`.toLowerCase().includes(s)).slice(0, 6);
  }, [q]);
  return (
    <div className="relative w-full max-w-md">
      <MagnifyingGlass className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        placeholder={`Search ${GAMES.length} games`}
        aria-label="Search games"
        className="h-10 w-full rounded-full border border-line bg-surface pl-9 pr-4 text-sm text-text placeholder:text-muted focus:border-teal/60 focus:outline-none"
      />
      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-12 z-50 overflow-hidden rounded-[14px] border border-line bg-raised shadow-2xl">
          {results.map((g) => {
            const Icon = ICONS[g.icon];
            return (
              <Link key={g.slug} href={`/game/${g.slug}/`} className="flex items-center gap-3 px-3 py-2 text-sm hover:bg-surface">
                <span className="grid h-8 w-8 place-items-center rounded-lg" style={{ background: `linear-gradient(135deg, ${g.colors[0]}, ${g.colors[1]})` }}>
                  <Icon weight="duotone" className="h-4 w-4 text-white" />
                </span>
                <span className="font-medium">{g.title}</span>
                <span className="ml-auto text-xs text-muted">{g.genre === "io" ? ".io" : g.genre}</span>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}

function PlayerPills() {
  const p = usePlayer();
  const s = streak(p);
  const { lv } = level(p.xp);
  return (
    <div className="flex items-center gap-2">
      <Link href="/me/" className="hidden items-center gap-1.5 rounded-full border border-gold/30 bg-gold/10 px-3 py-1.5 text-[13px] font-semibold text-gold sm:inline-flex" title={s.doneToday ? "Streak kept today" : "Finish a round today to keep your streak"}>
        <Fire weight="fill" className={`h-4 w-4 ${s.doneToday ? "" : "flame-pulse"}`} />
        {s.count}-day streak
      </Link>
      <Link href="/me/" className="hidden items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-[13px] font-semibold md:inline-flex">
        <Lightning weight="fill" className="h-4 w-4 text-teal" />
        Lv {lv} · {p.xp} XP
      </Link>
    </div>
  );
}

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(location.hash || "#home");
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);
  const item = (href: string, label: string, Icon: typeof House) => {
    const active = PREVIEW
      ? toHash(href) === hash
      : href === "/" ? path === "/" : path.startsWith(href.replace("/#", "/__"));
    return (
      <Link
        key={label}
        href={href}
        onClick={onNavigate}
        className={`flex items-center gap-3 rounded-xl px-3 py-2 text-[14px] font-medium transition ${
          active ? "bg-raised text-text" : "text-muted hover:bg-raised/60 hover:text-text"
        }`}
      >
        <Icon weight={active ? "fill" : "regular"} className="h-[18px] w-[18px]" />
        {label}
      </Link>
    );
  };
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Main">
      {MAIN.map((m) => item(m.href, m.label, m.icon))}
      <div className="my-3 h-px bg-line" />
      <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted/80">Play by mood</div>
      {INTENT.map((m) => item(m.href, m.label, m.icon))}
      <div className="my-3 h-px bg-line" />
      <div className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted/80">Genres</div>
      {GENRES.map((g) => item(`/c/${g.key}/`, g.label, ICONS[g.icon]))}
    </nav>
  );
}

function QuestToast() {
  const t = useToast();
  if (!t) return null;
  return (
    <div className="toast-in fixed bottom-5 left-1/2 z-[60] flex -translate-x-1/2 items-center gap-3 rounded-2xl border border-teal/40 bg-raised px-4 py-3 shadow-2xl" role="status">
      <span className="grid h-9 w-9 place-items-center rounded-full bg-teal/15 text-teal">
        <Trophy weight="fill" className="h-5 w-5" />
      </span>
      <div>
        <div className="text-sm font-semibold">{t.title}</div>
        <div className="text-xs font-bold text-gold">+{t.xp} XP</div>
      </div>
    </div>
  );
}

export function Shell({ children }: { children: React.ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-ink/85 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1680px] items-center gap-3 px-4 lg:px-6">
          <button className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-raised lg:hidden" aria-label="Open menu" onClick={() => setDrawer(true)}>
            <List weight="bold" className="h-5 w-5" />
          </button>
          <div className="lg:w-[208px]">
            <Logo />
          </div>
          <div className="flex flex-1 justify-center">
            <Search />
          </div>
          <PlayerPills />
          <Link href="/developers/" className="hidden items-center gap-1.5 rounded-full px-3 py-2 text-[13px] font-semibold text-muted hover:bg-raised hover:text-text xl:inline-flex">
            <Code weight="bold" className="h-4 w-4" /> Developers
          </Link>
          <Link href="/me/" className="hidden h-10 items-center rounded-full bg-coral px-4 text-sm font-semibold text-white shadow-[0_0_0_1px_rgba(255,92,77,0.45)] transition hover:bg-coral-deep active:shadow-[0_0_0_2px_rgba(255,92,77,0.6)] sm:inline-flex">
            Sign in to save
          </Link>
        </div>
      </header>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setDrawer(false)} />
          <div className="absolute inset-y-0 left-0 w-72 overflow-y-auto border-r border-line bg-surface p-4">
            <div className="mb-4 flex items-center justify-between">
              <Logo />
              <button aria-label="Close menu" onClick={() => setDrawer(false)} className="grid h-9 w-9 place-items-center rounded-full hover:bg-raised">
                <X className="h-5 w-5" />
              </button>
            </div>
            <NavLinks onNavigate={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <div className="mx-auto flex max-w-[1680px]">
        <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[232px] shrink-0 overflow-y-auto border-r border-line px-3 py-4 lg:block no-scrollbar">
          <NavLinks />
        </aside>
        <main className="min-w-0 flex-1 px-4 pb-16 pt-6 lg:px-6">{children}</main>
      </div>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1680px] flex-col gap-4 px-4 py-8 text-sm text-muted lg:flex-row lg:items-center lg:justify-between lg:px-6">
          <div className="flex items-center gap-3">
            <Logo />
            <span>Free browser games with progress that follows you.</span>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/developers/" className="hover:text-text">Developers</Link>
            <span>Parents &amp; schools</span>
            <span>Privacy</span>
            <span>Terms</span>
            <span>© 2026 Rally (prototype)</span>
          </div>
        </div>
      </footer>
      <QuestToast />
    </>
  );
}
