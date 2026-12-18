import { ADSENSE_CLIENT } from "@/lib/site";

export const dynamic = "force-static";

export function GET() {
  const pub = ADSENSE_CLIENT.replace(/^ca-/, "");
  const body = pub ? `google.com, ${pub}, DIRECT, f08c47fec0942fa0\n` : "# Ads are not configured yet\n";
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
