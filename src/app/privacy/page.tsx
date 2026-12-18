import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Prose } from "@/components/Prose";
import { LEGAL_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy", alternates: { canonical: "/privacy/" } };

export default function Privacy() {
  return (
    <Prose title="Privacy policy" updated="December 18, 2026">
      <p>
        This policy explains what information {SITE_NAME} (&quot;we&quot;, operated by {LEGAL_NAME}) collects when you use this website and the games on it, how it is used,
        and the choices you have. {SITE_NAME} works without an account: you can play every game without telling us who you are.
      </p>

      <h2>Information stored on your device</h2>
      <p>
        We use your browser&apos;s local storage to keep your progress on this device: XP, level, streak, daily quests, best scores, recently played games, likes,
        and the optional player name you choose. This data stays in your browser. Clearing your browser data removes it.
      </p>

      <h2>Information we collect</h2>
      <ul>
        <li><b>Gameplay events:</b> when a game loads, starts, stops and ends a round, with the score, a random session id and the game id. We use this to count plays, build leaderboards and pay game creators.</li>
        <li><b>Player name:</b> if you set one, it is sent with your round scores and shown publicly on leaderboards. Do not use your real full name.</li>
        <li><b>Likes and dislikes:</b> stored with a random id generated in your browser, so you can change your vote.</li>
        <li><b>Contact form:</b> the name, email address and message you send us, used only to reply to you.</li>
        <li><b>Server logs:</b> our hosting provider records standard request data, such as IP address, browser type and the page requested, for security and to keep the service running.</li>
      </ul>
      <p>We do not sell personal information.</p>

      <h2>Advertising and cookies</h2>
      <p>
        {SITE_NAME} is free because it shows ads. We use Google AdSense, including Google H5 Games Ads inside games. Third-party vendors, including Google, use cookies
        and similar technologies to serve ads based on your prior visits to this website or other websites. Google&apos;s use of advertising cookies enables it and its
        partners to serve ads to you based on your visits to this and other sites on the internet.
      </p>
      <ul>
        <li>You can opt out of personalized advertising in <a href="https://adssettings.google.com" rel="noopener noreferrer" target="_blank">Google Ads Settings</a>.</li>
        <li>You can opt out of some third-party vendors&apos; use of cookies for personalized advertising at <a href="https://www.aboutads.info/choices/" rel="noopener noreferrer" target="_blank">aboutads.info</a>.</li>
        <li>Learn <a href="https://policies.google.com/technologies/partner-sites" rel="noopener noreferrer" target="_blank">how Google uses information from sites that use its services</a>.</li>
      </ul>
      <p>
        If you are in the European Economic Area, the United Kingdom or Switzerland, we ask for your consent through a consent message before personalized ads are shown,
        and you can change your choice at any time from that message.
      </p>

      <h2>Games made by other creators</h2>
      <p>
        Some games are made by independent creators or hosted by partners. Games run in a sandboxed frame. Games hosted by partners may use their own cookies and ads,
        governed by their own privacy policies.
      </p>

      <h2>Tournaments and sponsors</h2>
      <p>
        When you enter a tournament we collect the player name you choose (shown publicly on that tournament&apos;s leaderboard with your scores) and your email
        address, which we use only to contact you if you win. We don&apos;t sell entrant emails or give them to sponsors, except what&apos;s needed to deliver a
        prize you accept. Entrant emails are deleted 90 days after the tournament ends.
      </p>
      <p>
        Sponsored placements are always labelled. We count how often they are seen and clicked to report totals to the sponsor; these counts are not linked
        to you. Clicking a sponsored link takes you to the sponsor&apos;s own site, which has its own privacy policy.
      </p>

      <h2>Children</h2>
      <p>
        {SITE_NAME} is a general-audience site and is not directed to children under 13. We do not knowingly collect personal information from children under 13.
        If you believe a child has sent us personal information, <Link href="/contact/?topic=privacy">contact us</Link> and we will delete it.
      </p>

      <h2>How long we keep data</h2>
      <p>Gameplay events are kept for up to 24 months for statistics and creator payouts. Contact messages are kept for as long as needed to handle your request. Tournament entrant emails are deleted 90 days after the tournament ends.</p>

      <h2>Your rights</h2>
      <p>
        Depending on where you live, you may have the right to access, correct or delete personal information we hold about you, and to object to or restrict its
        processing. Because we do not ask who you are, the easiest way to delete your progress is to clear this site&apos;s data in your browser. For anything else,{" "}
        <Link href="/contact/?topic=privacy">contact us</Link>.
      </p>

      <h2>Changes</h2>
      <p>We may update this policy. The date at the top shows when it last changed.</p>

      <h2>Contact</h2>
      <p>Questions about privacy: use our <Link href="/contact/?topic=privacy">contact form</Link>.</p>
    </Prose>
  );
}
