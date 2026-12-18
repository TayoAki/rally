"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";

export const PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";

/** "/game/x/" -> "#game-x", "/c/io/" -> "#c-io", "/#friends" -> "#friends", "/" -> "#home" */
export function toHash(href: string) {
  if (href === "/" || href === "") return "#home";
  if (href.startsWith("/#")) return href.slice(1);
  const parts = href.split("/").filter(Boolean);
  return "#" + parts.join("-");
}

type Props = Omit<ComponentProps<"a">, "href"> & { href: string };

export default function AppLink({ href, children, ...rest }: Props) {
  if (PREVIEW) {
    return (
      <a href={toHash(href)} {...rest}>
        {children}
      </a>
    );
  }
  return (
    <NextLink href={href} {...rest}>
      {children}
    </NextLink>
  );
}
