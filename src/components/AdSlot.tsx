"use client";

import { useEffect, useRef } from "react";
import { AD_SLOTS, ADS_ON, ADSENSE_CLIENT } from "@/lib/site";

/** A responsive AdSense display unit. Renders nothing until AdSense and the slot id are configured. */
export function AdSlot({ slot, className = "" }: { slot: keyof typeof AD_SLOTS; className?: string }) {
  const id = AD_SLOTS[slot];
  const ref = useRef<HTMLModElement>(null);
  useEffect(() => {
    if (!ADS_ON || !id || !ref.current || ref.current.dataset.loaded) return;
    ref.current.dataset.loaded = "1";
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      /* blocked */
    }
  }, [id]);
  if (!ADS_ON || !id) return null;
  return (
    <div className={`overflow-hidden ${className}`} aria-label="Advertisement">
      <div className="mb-1 text-center text-[10px] font-semibold uppercase tracking-wider text-muted/70">Advertisement</div>
      <ins
        ref={ref}
        className="adsbygoogle block"
        style={{ display: "block" }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={id}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </div>
  );
}
