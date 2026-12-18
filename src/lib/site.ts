/** Site-wide settings from environment variables (NEXT_PUBLIC_* are baked in at build time). */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export const API_URL = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/$/, "");
export const SITE_NAME = process.env.NEXT_PUBLIC_SITE_NAME || "Rally";
export const LEGAL_NAME = process.env.NEXT_PUBLIC_LEGAL_NAME || "Rally";
export const ADSENSE_CLIENT = (process.env.NEXT_PUBLIC_ADSENSE_CLIENT || "").trim(); // ca-pub-…
export const AD_SLOTS = {
  home: process.env.NEXT_PUBLIC_AD_SLOT_HOME || "",
  game: process.env.NEXT_PUBLIC_AD_SLOT_GAME || "",
  list: process.env.NEXT_PUBLIC_AD_SLOT_LIST || "",
};
export const ADS_ON = /^ca-pub-\d{10,20}$/.test(ADSENSE_CLIENT);
