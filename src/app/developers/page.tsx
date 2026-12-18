import type { Metadata } from "next";
import { DevelopersView } from "@/views/DevelopersView";

export const metadata: Metadata = { title: "Publish on Rally — Keep 70%, stay non-exclusive" };

export default function Developers() {
  return <DevelopersView />;
}
