import type { Metadata } from "next";
import { Trophy } from "@phosphor-icons/react/dist/ssr";
import { getPromos } from "@/lib/api";
import { TournamentBanner } from "@/components/Sponsored";

export const revalidate = 30;
export const metadata: Metadata = {
  title: "Tournaments",
  description: "Free-to-enter game tournaments with real prizes. Set the top score and win.",
  alternates: { canonical: "/tournaments/" },
};

export default async function Tournaments() {
  const { tournaments } = await getPromos();
  const groups = [
    ["Live now", tournaments.filter((t) => t.phase === "live")],
    ["Coming up", tournaments.filter((t) => t.phase === "upcoming")],
    ["Recently ended", tournaments.filter((t) => t.phase === "ended")],
  ] as const;
  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-bold md:text-4xl">Tournaments</h1>
        <p className="mt-2 max-w-2xl text-muted">Free to enter, decided by skill. Set the best score before the clock runs out and win prizes from our sponsors.</p>
      </div>
      {tournaments.length ? (
        groups.map(([label, list]) =>
          list.length ? (
            <section key={label} className="space-y-3">
              <h2 className="font-display text-xl font-bold">{label}</h2>
              {list.map((t) => <TournamentBanner key={t.id} promo={t} placement="tournaments_list" />)}
            </section>
          ) : null,
        )
      ) : (
        <div className="rounded-[18px] border border-line bg-surface p-8 text-center">
          <Trophy className="mx-auto h-10 w-10 text-gold" />
          <h2 className="mt-3 font-display text-xl font-bold">No tournaments right now</h2>
          <p className="mt-1 text-muted">New ones are announced on the home page. Meanwhile, climb this week&apos;s season leaderboard.</p>
        </div>
      )}
    </div>
  );
}
