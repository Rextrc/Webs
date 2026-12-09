"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

/** Normal browser scrolling (no scroll hijacking). Only jumps to the top on a new page. */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  useEffect(() => {
    if (window.location.hash) return;
    window.scrollTo(0, 0);
  }, [pathname]);
  return <>{children}</>;
}
