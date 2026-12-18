"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { CreatorGameView } from "@/views/CreatorGameView";

function Inner() {
  const params = useSearchParams();
  return <CreatorGameView id={params.get("g")} />;
}

export default function CreatorGamePage() {
  return (
    <Suspense fallback={<div className="aspect-video w-full animate-pulse rounded-[18px] border border-line bg-surface" />}>
      <Inner />
    </Suspense>
  );
}
