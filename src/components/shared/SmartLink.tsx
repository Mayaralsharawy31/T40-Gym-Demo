"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { adminNav, appNav, siteFlows, siteNav } from "@/config/navigation";
import { toast } from "./Toaster";

const allRoutes = [...siteNav, ...siteFlows, ...appNav, ...adminNav];

/** True when the route is listed as planned (not built yet) in config/navigation.ts. */
export function isPlanned(href: string) {
  const path = href.split(/[?#]/)[0];
  const item = allRoutes.find((r) => r.href === path);
  return item ? !item.built : false;
}

/**
 * A Link that knows which pages exist. Links to planned pages show a short
 * "coming in the next phase" message instead of a 404 during the pitch.
 */
export function SmartLink({ href, onClick, ...props }: ComponentProps<typeof Link> & { href: string }) {
  if (isPlanned(href)) {
    return (
      <a
        href={href}
        {...(props as ComponentProps<"a">)}
        onClick={(e) => {
          e.preventDefault();
          onClick?.(e);
          const label = allRoutes.find((r) => r.href === href.split(/[?#]/)[0])?.label ?? "This page";
          toast(`${label} is planned for the next build phase.`, "info");
        }}
      />
    );
  }
  return <Link href={href} onClick={onClick} {...props} />;
}
