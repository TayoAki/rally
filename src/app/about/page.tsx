import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Prose } from "@/components/Prose";
import { SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "About", alternates: { canonical: "/about/" } };

export default function About() {
  return (
    <Prose title={`About ${SITE_NAME}`}>
      <p>
        {SITE_NAME} is a free browser-game site built around games worth coming back to. Every game plays instantly on desktop, Chromebook and mobile: no download,
        no account and no login needed to start.
      </p>
      <h2>What makes it different</h2>
      <ul>
        <li><b>Progress that follows you between games:</b> a daily streak, XP and levels, and daily quests that span the whole catalog.</li>
        <li><b>Weekly seasons:</b> every finished round earns season points, and each game has its own weekly leaderboard.</li>
        <li><b>Built for creators:</b> anyone who builds a game with Claude can publish it to {SITE_NAME} in one step with {SITE_NAME} Publish, share it instantly, and earn 70% of the ad revenue it brings in.</li>
      </ul>
      <h2>How {SITE_NAME} stays free</h2>
      <p>
        We show ads beside games and at natural breaks inside them, like after a round ends. We never show ads before you&apos;ve played, and we cap how often they appear.
        Read more in our <Link href="/privacy/">privacy policy</Link>.
      </p>
      <h2>Get in touch</h2>
      <p>
        Questions, partnership ideas or a game you&apos;d like us to feature? <Link href="/contact/">Contact us</Link>. Brands can{" "}
        <Link href="/contact/?topic=advertise">ask about sponsorships</Link>, and developers can start on the <Link href="/developers/">developer page</Link>.
      </p>
    </Prose>
  );
}
