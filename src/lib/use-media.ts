"use client";

import { useSyncExternalStore } from "react";

/** Subscribe to a media query. Returns `fallback` during SSR. */
export function useMediaQuery(query: string, fallback = false) {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(query).matches,
    () => fallback,
  );
}

export const usePrefersReducedMotion = () => useMediaQuery("(prefers-reduced-motion: reduce)");
export const useFinePointer = () => useMediaQuery("(hover: hover) and (pointer: fine)");

const noop = () => () => {};

/** False during SSR and hydration, true afterwards. */
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** Current value of a query-string parameter, kept in sync with history navigation. */
export function useSearchParam(name: string) {
  return useSyncExternalStore(
    (onChange) => {
      window.addEventListener("popstate", onChange);
      return () => window.removeEventListener("popstate", onChange);
    },
    () => new URLSearchParams(window.location.search).get(name),
    () => null,
  );
}
