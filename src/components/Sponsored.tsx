"use client";

/* eslint-disable @next/next/no-img-element -- advertiser creatives are served from the API's asset store */
import Link from "@/components/AppLink";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowUpRight, Trophy, Timer, Play } from "@phosphor-icons/react/dist/ssr";
import { goUrl, onColor, type Placement, type Promo } from "@/lib/promos";
import { trackPromoView } from "@/lib/telemetry";
import type { Game } from "@/lib/catalog";
import { GameArt } from "./GameArt";

/** Counts an impression once at least half the placement has been on screen for one second. */
export function Seen({ id, placement, children, className = "" }: { id: string; placement: Placement; children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          timer = setTimeout(() => {
            trackPromoView(id, placement);
            io.disconnect();
          }, 1000);
        } else if (timer) {
          clearTimeout(timer);
          timer = null;
        }
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer) clearTimeout(timer);
    };
  }, [id, placement]);
  return <div ref={ref} className={className}>{children}</div>;
}

export function SponsoredLabel({ advertiser, className = "" }: { advertiser?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/90 backdrop-blur ${className}`}>
      Sponsored{advertiser ? <span className="font-semibold normal-case tracking-normal text-white/70">· {advertiser}</span> : null}
    </span>
  );
}

const ext = { target: "_blank", rel: "sponsored noopener" } as const;

/** Home-page takeover: the brand owns the top of the page. */
export function Takeover({ promo }: { promo: Promo }) {
  const accent = promo.brand_color || "#ff5c4d";
  return (
    <Seen id={promo.id} placement="home_takeover">
      <section
        className="relative overflow-hidden rounded-[22px] border"
        style={{ borderColor: `${accent}66`, boxShadow: `0 0 60px -20px ${accent}` }}
        aria-label={`Sponsored by ${promo.advertiser}`}
      >
        <picture>
          {promo.image_mobile_url && <source media="(max-width: 767px)" srcSet={promo.image_mobile_url} />}
          <img src={promo.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </picture>
        <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />
        <div className="relative flex min-h-[260px] flex-col justify-end gap-3 p-6 md:min-h-[300px] md:p-8">
          <div className="flex items-center gap-3">
            {promo.logo_url && <img src={promo.logo_url} alt={promo.advertiser} className="h-10 w-10 rounded-lg bg-white object-contain p-1" />}
            <SponsoredLabel advertiser={promo.advertiser} />
          </div>
          {promo.headline && <h2 className="max-w-2xl font-display text-[30px] font-bold leading-tight text-white md:text-[40px]">{promo.headline}</h2>}
          {promo.body && <p className="max-w-xl text-[15px] leading-6 text-white/85">{promo.body}</p>}
          {promo.has_link && (
            <a href={goUrl(promo.id, "home_takeover")} {...ext}
              className="inline-flex h-12 w-fit items-center gap-2 rounded-full px-6 font-semibold transition hover:brightness-110"
              style={{ background: accent, color: onColor(accent) }}>
              {promo.cta_label || "Learn more"} <ArrowUpRight weight="bold" className="h-4 w-4" />
            </a>
          )}
        </div>
      </section>
    </Seen>
  );
}

/** A native card that sits among the games, clearly labelled. */
export function SponsoredCard({ promo, className = "" }: { promo: Promo; className?: string }) {
  return (
    <Seen id={promo.id} placement="home_card" className={className}>
      <a href={goUrl(promo.id, "home_card")} {...ext}
        className="group relative block aspect-[4/3] overflow-hidden rounded-[14px] border border-line bg-surface transition duration-200 hover:-translate-y-0.5 hover:border-white/20">
        <img src={promo.image_url} alt="" className="absolute inset-0 h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]" />
        <SponsoredLabel className="absolute left-2 top-2" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 pt-10">
          <div className="text-[15px] font-bold leading-tight text-white">{promo.headline || promo.advertiser}</div>
          <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-white/75">
            {promo.advertiser} · {promo.cta_label || "Learn more"} <ArrowUpRight className="h-3 w-3" />
          </div>
        </div>
      </a>
    </Seen>
  );
}

/** "Presented by" strip for a branded game, on its game page. */
export function PresentedBy({ promo }: { promo: Promo }) {
  return (
    <Seen id={promo.id} placement="game_sponsor">
      <div className="flex flex-wrap items-center gap-3 rounded-[14px] border border-line bg-surface px-4 py-3"
        style={promo.brand_color ? { borderColor: `${promo.brand_color}66` } : undefined}>
        {promo.logo_url && <img src={promo.logo_url} alt="" className="h-8 w-8 rounded-md bg-white object-contain p-0.5" />}
        <div className="mr-auto text-sm">
          <span className="text-muted">Presented by </span><span className="font-semibold">{promo.advertiser}</span>
          {promo.headline && <span className="text-muted"> · {promo.headline}</span>}
        </div>
        {promo.has_link && (
          <a href={goUrl(promo.id, "game_sponsor")} {...ext} className="inline-flex h-9 items-center gap-1 rounded-full border border-line bg-raised px-3 text-[13px] font-semibold hover:border-white/30">
            {promo.cta_label || `Visit ${promo.advertiser}`} <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </Seen>
  );
}

/** A branded game featured on the home page. */
export function BrandedFeature({ promo, game }: { promo: Promo; game: Game }) {
  return (
    <Seen id={promo.id} placement="home_branded">
      <section className="grid overflow-hidden rounded-[18px] border border-line bg-surface md:grid-cols-[1.2fr_1fr]"
        style={promo.brand_color ? { borderColor: `${promo.brand_color}66` } : undefined}>
        <Link href={game.href} className="relative block min-h-[200px]">
          <GameArt game={game} large />
          <SponsoredLabel advertiser={promo.advertiser} className="absolute left-3 top-3" />
        </Link>
        <div className="flex flex-col justify-center gap-3 p-6">
          <div className="flex items-center gap-2 text-sm text-muted">
            {promo.logo_url && <img src={promo.logo_url} alt="" className="h-7 w-7 rounded-md bg-white object-contain p-0.5" />}
            Presented by <span className="font-semibold text-text">{promo.advertiser}</span>
          </div>
          <h2 className="font-display text-2xl font-bold">{promo.headline || game.title}</h2>
          <p className="text-[15px] leading-6 text-muted">{promo.body || game.blurb}</p>
          <Link href={game.href} className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-coral px-5 font-semibold text-white hover:bg-coral-deep">
            <Play weight="fill" className="h-4 w-4" /> Play {game.title}
          </Link>
        </div>
      </section>
    </Seen>
  );
}

function useCountdown(to: string) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return "";
  const ms = Math.max(0, Date.parse(to) - now);
  const d = Math.floor(ms / 864e5), h = Math.floor((ms % 864e5) / 36e5), m = Math.floor((ms % 36e5) / 6e4);
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

export function Countdown({ promo }: { promo: Promo }) {
  const target = promo.phase === "upcoming" ? promo.start_at : promo.end_at;
  const left = useCountdown(target);
  if (promo.phase === "ended") return <span>Ended</span>;
  return <span suppressHydrationWarning>{promo.phase === "upcoming" ? "Starts in " : "Ends in "}{left || "…"}</span>;
}

/** Tournament call-out for the home page and the tournament's game page. */
export function TournamentBanner({ promo, placement }: { promo: Promo; placement: Placement }) {
  const accent = promo.brand_color || "#ffc23d";
  return (
    <Seen id={promo.id} placement={placement}>
      <Link href={`/t/${promo.slug}/`}
        className="group flex flex-wrap items-center gap-4 rounded-[18px] border bg-surface p-4 transition hover:-translate-y-0.5 md:p-5"
        style={{ borderColor: `${accent}80`, background: `linear-gradient(100deg, ${accent}26, transparent 60%)` }}>
        <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl" style={{ background: `${accent}33`, color: accent }}>
          <Trophy weight="fill" className="h-6 w-6" />
        </span>
        <div className="mr-auto min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wider" style={{ color: accent }}>
            {promo.phase === "live" ? "Tournament live" : promo.phase === "upcoming" ? "Tournament coming up" : "Tournament ended"}
            <span className="font-semibold normal-case tracking-normal text-muted">· Sponsored by {promo.advertiser}</span>
          </div>
          <div className="font-display text-lg font-bold">{promo.headline || "Tournament"}</div>
          <div className="text-sm text-muted">Prize: {promo.prize}</div>
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1 text-muted"><Timer className="h-4 w-4" /> <Countdown promo={promo} /></span>
          <span className="inline-flex h-10 items-center rounded-full px-4 font-semibold" style={{ background: accent, color: onColor(accent) }}>
            {promo.phase === "ended" ? "See results" : "Enter free"}
          </span>
        </div>
      </Link>
    </Seen>
  );
}
