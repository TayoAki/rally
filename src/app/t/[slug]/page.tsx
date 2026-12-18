/* eslint-disable @next/next/no-img-element -- sponsor creatives come from the API's asset store */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "@/components/AppLink";
import { Play, Trophy, CalendarBlank, ArrowUpRight } from "@phosphor-icons/react/dist/ssr";
import { getCatalog, getTournament } from "@/lib/api";
import { fmtDate, gameHref, goUrl, onColor } from "@/lib/promos";
import { LEGAL_NAME } from "@/lib/site";
import { Countdown, Seen, SponsoredLabel } from "@/components/Sponsored";
import { TournamentClient } from "./TournamentClient";

export const revalidate = 30;

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const d = await getTournament(slug);
  if (!d) return { title: "Tournament not found", robots: { index: false } };
  const t = d.tournament;
  return {
    title: t.headline || `${t.advertiser} tournament`,
    description: `Free to enter. Prize: ${t.prize}. Sponsored by ${t.advertiser}.`,
    alternates: { canonical: `/t/${slug}/` },
    openGraph: t.image_url ? { images: [{ url: t.image_url }] } : undefined,
  };
}

export default async function TournamentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [d, catalog] = await Promise.all([getTournament(slug), getCatalog()]);
  if (!d) notFound();
  const t = d.tournament;
  const game = catalog.find((g) => g.statId === t.game_id);
  const accent = t.brand_color || "#ffc23d";
  return (
    <div className="space-y-8">
      <nav className="text-[13px] text-muted" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-text">Home</Link> / <Link href="/tournaments/" className="hover:text-text">Tournaments</Link> /{" "}
        <span className="text-text">{t.headline || "Tournament"}</span>
      </nav>

      <Seen id={t.id} placement="tournament_page">
        <section className="relative overflow-hidden rounded-[22px] border" style={{ borderColor: `${accent}66` }}>
          {t.image_url ? <img src={t.image_url} alt="" className="absolute inset-0 h-full w-full object-cover" /> : null}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/65 to-black/20" style={t.image_url ? undefined : { background: `linear-gradient(110deg, ${accent}40, #151a24 60%)` }} />
          <div className="relative space-y-4 p-6 md:p-10">
            <div className="flex flex-wrap items-center gap-3">
              {t.logo_url && <img src={t.logo_url} alt={t.advertiser} className="h-10 w-10 rounded-lg bg-white object-contain p-1" />}
              <SponsoredLabel advertiser={t.advertiser} />
              <span className="rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider" style={{ background: accent, color: onColor(accent) }}>
                {t.phase === "live" ? "Live now" : t.phase === "upcoming" ? "Coming up" : "Ended"}
              </span>
            </div>
            <h1 className="max-w-3xl font-display text-[32px] font-bold leading-tight text-white md:text-[46px]">{t.headline || `${t.advertiser} tournament`}</h1>
            {t.body && <p className="max-w-2xl text-[16px] leading-7 text-white/85">{t.body}</p>}
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/85">
              <span className="inline-flex items-center gap-1.5"><Trophy weight="fill" className="h-4 w-4" style={{ color: accent }} /> {t.prize}</span>
              <span className="inline-flex items-center gap-1.5"><CalendarBlank className="h-4 w-4" /> {fmtDate(t.start_at)} – {fmtDate(t.end_at)}</span>
              <span className="rounded-full bg-black/40 px-2.5 py-0.5 font-semibold text-white"><Countdown promo={t} /></span>
            </div>
            <div className="flex flex-wrap gap-3 pt-2">
              {game && t.phase !== "ended" && (
                <Link href={gameHref(t.game_id)} className="inline-flex h-12 items-center gap-2 rounded-full bg-coral px-6 font-semibold text-white hover:bg-coral-deep">
                  <Play weight="fill" className="h-4 w-4" /> Play {game.title}
                </Link>
              )}
              {t.has_link && (
                <a href={goUrl(t.id, "tournament_page")} target="_blank" rel="sponsored noopener" className="inline-flex h-12 items-center gap-2 rounded-full border border-white/25 bg-black/30 px-6 font-semibold text-white hover:border-white/50">
                  {t.cta_label || `Visit ${t.advertiser}`} <ArrowUpRight className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </section>
      </Seen>

      <TournamentClient slug={slug} initial={d} />

      <section id="rules" className="scroll-mt-20 rounded-[18px] border border-line bg-surface p-6 text-[15px] leading-7 text-text/90">
        <h2 className="font-display text-xl font-bold">Official rules</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-muted">
          <li><b className="text-text">No purchase necessary.</b> Entry is free. Buying anything does not improve your chances.</li>
          <li><b className="text-text">Sponsor:</b> {t.advertiser}. <b className="text-text">Organizer:</b> {LEGAL_NAME}.</li>
          <li><b className="text-text">How to win:</b> this is a contest of skill. Entrants are ranked by their highest single-round score in {game?.title ?? "the tournament game"} between {fmtDate(t.start_at)} and {fmtDate(t.end_at)}. Ties go to whoever reached the score first. The top {t.winners} {t.winners === 1 ? "entrant wins" : "entrants win"}.</li>
          <li><b className="text-text">Prizes:</b> {t.prize.replace(/[.\s]+$/, "")}. Prizes can&apos;t be transferred or exchanged for cash; the sponsor may substitute a prize of equal or greater value. Winners are responsible for any taxes.</li>
          <li><b className="text-text">Eligibility:</b> open to people aged 13 or older. Entrants under 18 need a parent or guardian&apos;s permission, and a parent or guardian may have to accept the prize for them. Employees of the sponsor and organizer and their households can&apos;t win. Void where prohibited.</li>
          <li><b className="text-text">Fair play:</b> one entry per person. Multiple entries, bots, scripts, modified game files or exploiting bugs lead to disqualification. We review play data before confirming winners.</li>
          <li><b className="text-text">Winners</b> are emailed within 7 days after the end and must reply within 14 days, or the prize passes to the next entrant.</li>
          <li><b className="text-text">Your data:</b> your player name and score appear publicly on the leaderboard. Your email is used only to contact you if you win, is not given to the sponsor except as needed to deliver a prize you accept, and is deleted 90 days after the tournament ends. See our <Link href="/privacy/">privacy policy</Link>.</li>
          <li>We may pause, change or cancel the tournament if technical problems, fraud or anything else outside our control affects it fairly.</li>
        </ul>
        {t.rules && (
          <>
            <h3 className="mt-5 font-display text-lg font-bold">Additional rules from the sponsor</h3>
            <p className="mt-2 whitespace-pre-wrap text-muted">{t.rules}</p>
          </>
        )}
      </section>
    </div>
  );
}
