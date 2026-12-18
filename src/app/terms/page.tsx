import type { Metadata } from "next";
import Link from "@/components/AppLink";
import { Prose } from "@/components/Prose";
import { LEGAL_NAME, SITE_NAME } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of service", alternates: { canonical: "/terms/" } };

export default function Terms() {
  return (
    <Prose title="Terms of service" updated="December 18, 2026">
      <p>These terms apply to your use of {SITE_NAME}, operated by {LEGAL_NAME}. By using the site you agree to them.</p>

      <h2>Using {SITE_NAME}</h2>
      <ul>
        <li>The games are free to play for personal, non-commercial use.</li>
        <li>Don&apos;t try to break, overload, scrape or reverse-engineer the service, cheat on leaderboards, or interfere with ads.</li>
        <li>Player names must not be offensive, impersonate someone or include personal information. We may remove any name or score.</li>
      </ul>

      <h2>Games from creators and partners</h2>
      <p>
        Many games are made by independent creators or provided by partners. They are offered as is. We review games before they are listed publicly, but we don&apos;t
        guarantee that every game works, and unlisted preview links are not reviewed. Report a problem through the <Link href="/contact/?topic=report">contact form</Link>.
      </p>

      <h2>Publishing games on {SITE_NAME}</h2>
      <ul>
        <li>You must own or have the rights to everything in the game you publish, and it must follow our content rules: nothing sexual, hateful, graphically violent, illegal or harmful, and no malware or crypto mining.</li>
        <li>You keep ownership of your game. You give {SITE_NAME} a worldwide, non-exclusive, royalty-free license to host, display, promote and show ads alongside and within it while it is published. You can remove it at any time.</li>
        <li>For games published by creators through {SITE_NAME} Publish, we share 70% of the net ad revenue attributed to your game by ad impressions. Payouts are made monthly once your balance reaches €50, after we verify your payment details. We may withhold revenue from invalid traffic or policy violations.</li>
        <li>Keep your developer key secret. Anyone with it can update your games.</li>
        <li>We may unlist or remove any game at our discretion, including after a complaint.</li>
      </ul>

      <h2>Sponsored content and tournaments</h2>
      <p>
        Some placements, games and tournaments are paid for by sponsors and are labelled &ldquo;Sponsored&rdquo; or &ldquo;Presented by&rdquo;. Links to sponsors take you to their own
        sites, which we don&apos;t control. Each tournament has official rules on its page; if they conflict with these terms, the tournament&apos;s rules apply to that tournament.
      </p>

      <h2>Copyright complaints</h2>
      <p>
        If you believe content on {SITE_NAME} infringes your copyright, send us the details (the work, the page, and your contact information) through the{" "}
        <Link href="/contact/?topic=report">contact form</Link>. We respond to valid notices and remove infringing content.
      </p>

      <h2>Disclaimers and liability</h2>
      <p>
        {SITE_NAME} is provided &quot;as is&quot;, without warranties of any kind. To the extent allowed by law, we are not liable for indirect or consequential damages, or
        for lost progress, scores or data.
      </p>

      <h2>Changes</h2>
      <p>We may change these terms. If you keep using {SITE_NAME} after a change, the new terms apply.</p>
    </Prose>
  );
}
