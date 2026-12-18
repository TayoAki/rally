import { HomeView } from "@/views/HomeView";
import { PreviewRouter } from "@/views/PreviewRouter";

export default function Home() {
  return process.env.NEXT_PUBLIC_PREVIEW === "1" ? <PreviewRouter /> : <HomeView />;
}
