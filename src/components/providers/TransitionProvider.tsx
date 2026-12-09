"use client";

import NextLink from "next/link";
import { useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useMemo, type ComponentProps, type MouseEvent, type ReactNode } from "react";

type TransitionContextValue = {
  navigate: (href: string) => void;
  /** True once the intro loader has finished (or was skipped). */
  introDone: boolean;
  setIntroDone: (done: boolean) => void;
};

const TransitionContext = createContext<TransitionContextValue | null>(null);

export function useSiteTransition() {
  const ctx = useContext(TransitionContext);
  if (!ctx) throw new Error("useSiteTransition must be used inside <TransitionProvider>");
  return ctx;
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const navigate = useCallback((href: string) => router.push(href), [router]);
  const value = useMemo(() => ({ navigate, introDone: true, setIntroDone: () => {} }), [navigate]);
  return <TransitionContext.Provider value={value}>{children}</TransitionContext.Provider>;
}

type LinkProps = ComponentProps<typeof NextLink>;

/** Internal link that plays the page transition. Falls back to a normal link for new tabs etc. */
export function Link({ href, onClick, ...props }: LinkProps) {
  const { navigate } = useSiteTransition();
  const hrefString = typeof href === "string" ? href : (href.pathname ?? "/");

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(event);
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      props.target === "_blank" ||
      !hrefString.startsWith("/") ||
      hrefString.startsWith("/#")
    ) {
      return;
    }
    event.preventDefault();
    navigate(hrefString);
  };

  return <NextLink href={href} onClick={handleClick} {...props} />;
}
