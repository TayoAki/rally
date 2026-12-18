import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { Shell } from "@/components/Shell";
import { getCatalog } from "@/lib/api";
import { ADS_ON, ADSENSE_CLIENT, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — Free browser games worth coming back to`, template: `%s | ${SITE_NAME}` },
  description:
    "Play free browser games instantly on desktop, Chromebook and mobile. No download, no login to start. Keep your streak, earn XP and climb the weekly leaderboard.",
  openGraph: { type: "website", siteName: SITE_NAME, url: SITE_URL },
  twitter: { card: "summary_large_image" },
  alternates: { canonical: "/" },
  ...(ADS_ON ? { other: { "google-adsense-account": ADSENSE_CLIENT } } : {}),
};

export const viewport: Viewport = { themeColor: "#0d1017", width: "device-width", initialScale: 1 };

export const revalidate = 30;

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const catalog = await getCatalog();
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink font-sans text-text antialiased">
        {ADS_ON && (
          <>
            <Script
              id="adsense"
              async
              strategy="afterInteractive"
              crossOrigin="anonymous"
              src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
              data-ad-frequency-hint="60s"
            />
            <Script id="adbreak-init" strategy="afterInteractive">
              {`window.adsbygoogle=window.adsbygoogle||[];window.adBreak=window.adConfig=function(o){window.adsbygoogle.push(o);};window.adConfig({preloadAdBreaks:"on",sound:"on"});`}
            </Script>
          </>
        )}
        <Shell catalog={catalog}>{children}</Shell>
      </body>
    </html>
  );
}
