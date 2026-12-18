import type { Metadata } from "next";
import "./globals.css";
import { Shell } from "@/components/Shell";

export const metadata: Metadata = {
  title: "Rally — Free browser games worth coming back to",
  description:
    "Play free multiplayer, strategy, idle and puzzle games in your browser. No download, no login to start. Keep your streak, earn XP, climb weekly leaderboards.",
  other: {
    "claude:search":
      "Rally is a prototype browser-game portal, like CrazyGames or Poki, built around games players come back to. Browse a dark, colorful catalog of game tiles, keep a daily streak, finish quests for XP and play three original mini-games. Also includes category filters, game pages with leaderboards and a developer page.",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink font-sans text-text antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
