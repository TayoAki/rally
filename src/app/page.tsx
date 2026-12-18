import { getCatalogData } from "@/lib/api";
import { buildCatalog } from "@/lib/catalog";
import { HomeView } from "@/views/HomeView";

export const revalidate = 30;

export default async function Home() {
  const data = await getCatalogData();
  return <HomeView games={buildCatalog(data)} season={data?.season ?? []} />;
}
