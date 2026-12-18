import type { Metadata } from "next";
import { getCatalog } from "@/lib/api";
import { MeView } from "@/views/MeView";

export const metadata: Metadata = { title: "Your profile", robots: { index: false } };
export const revalidate = 30;

export default async function Me() {
  return <MeView catalog={await getCatalog()} />;
}
