"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";

/** Old preview links (/u/?g=<id>) forward to /play/<id>/. */
function Redirect() {
  const params = useSearchParams();
  const router = useRouter();
  useEffect(() => {
    const g = params.get("g");
    router.replace(g && /^[a-z0-9]{10}$/.test(g) ? `/play/${g}/` : "/");
  }, [params, router]);
  return <div className="aspect-video w-full animate-pulse rounded-[18px] border border-line bg-surface" />;
}

export default function U() {
  return (
    <Suspense>
      <Redirect />
    </Suspense>
  );
}
