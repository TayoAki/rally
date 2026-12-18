"use client";

import NextLink from "next/link";
import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"a">, "href"> & { href: string };

export default function AppLink({ href, children, ...rest }: Props) {
  return (
    <NextLink href={href} {...rest}>
      {children}
    </NextLink>
  );
}
