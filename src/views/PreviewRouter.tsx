"use client";

import { useEffect, useState } from "react";
import { GENRES, bySlug, type Genre } from "@/lib/catalog";
import { HomeView } from "./HomeView";
import { GameView } from "./GameView";
import { CategoryView } from "./CategoryView";
import { DevelopersView } from "./DevelopersView";
import { MeView } from "./MeView";

/** Single-page preview: every view lives behind a plain #name, so the site works under any path prefix. */
export function PreviewRouter() {
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(location.hash.slice(1));
    read();
    addEventListener("hashchange", read);
    return () => removeEventListener("hashchange", read);
  }, []);

  const game = hash.startsWith("game-") ? bySlug(hash.slice(5)) : undefined;
  const genre = hash.startsWith("c-") ? (hash.slice(2) as Genre) : undefined;
  const isView = !!game || (!!genre && GENRES.some((g) => g.key === genre)) || hash === "developers" || hash === "me";

  useEffect(() => {
    if (isView || !hash || hash === "home") {
      scrollTo({ top: 0 });
      return;
    }
    const t = setTimeout(() => document.getElementById(hash)?.scrollIntoView({ behavior: "smooth" }), 50);
    return () => clearTimeout(t);
  }, [hash, isView]);

  if (game) return <GameView key={game.slug} game={game} />;
  if (genre && GENRES.some((g) => g.key === genre)) return <CategoryView genre={genre} />;
  if (hash === "developers") return <DevelopersView />;
  if (hash === "me") return <MeView />;
  return <HomeView />;
}
