"use client";

import { AnimatePresence, motion } from "framer-motion";
import NextLink from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type MouseEvent,
  type ReactNode,
} from "react";
import { Wordmark } from "@/components/brand/Wordmark";
import { EASE_IN_OUT_QUINT } from "@/lib/motion";
import { usePrefersReducedMotion } from "@/lib/use-media";

type Phase = "idle" | "cover" | "reveal";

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

const LABELS: Record<string, string> = {
  "/": "Index",
  "/work": "Work",
  "/about": "About",
  "/contact": "Contact",
};

function labelFor(href: string) {
  const path = href.split(/[?#]/)[0];
  if (LABELS[path]) return LABELS[path];
  if (path.startsWith("/work/")) return "Project";
  return "";
}

export function TransitionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>("idle");
  const [label, setLabel] = useState("");
  const [introDone, setIntroDone] = useState(false);
  const pending = useRef<string | null>(null);
  const fromPath = useRef(pathname);

  const navigate = useCallback(
    (href: string) => {
      const target = href.split(/[?#]/)[0];
      if (target === pathname) {
        router.push(href);
        return;
      }
      if (reduced || phase !== "idle") {
        router.push(href);
        return;
      }
      fromPath.current = pathname;
      pending.current = href;
      setLabel(labelFor(href));
      setPhase("cover");
      router.prefetch(href);
    },
    [pathname, phase, reduced, router],
  );

  // Lift the curtain once the new route has rendered.
  useEffect(() => {
    if (phase === "cover" && pending.current === null && pathname !== fromPath.current) {
      const id = requestAnimationFrame(() => setPhase("reveal"));
      return () => cancelAnimationFrame(id);
    }
  }, [pathname, phase]);

  // Never leave the curtain down if a navigation fails or is cancelled.
  useEffect(() => {
    if (phase !== "cover") return;
    const timeout = window.setTimeout(() => setPhase("reveal"), 4000);
    return () => window.clearTimeout(timeout);
  }, [phase]);

  const onCovered = () => {
    if (phase !== "cover" || !pending.current) return;
    const href = pending.current;
    pending.current = null;
    router.push(href);
  };

  const value = useMemo(() => ({ navigate, introDone, setIntroDone }), [navigate, introDone]);

  return (
    <TransitionContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {phase !== "idle" && (
          <motion.div
            key="curtain"
            aria-hidden
            className="fixed inset-0 z-[70] flex items-end justify-between bg-ink px-gutter pb-[var(--gutter)] text-paper"
            initial={{ clipPath: "inset(100% 0% 0% 0%)" }}
            animate={
              phase === "cover"
                ? { clipPath: "inset(0% 0% 0% 0%)" }
                : { clipPath: "inset(0% 0% 100% 0%)" }
            }
            transition={{ duration: phase === "cover" ? 0.75 : 0.9, ease: EASE_IN_OUT_QUINT }}
            onAnimationComplete={() => (phase === "cover" ? onCovered() : setPhase("idle"))}
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: phase === "cover" ? 1 : 0, y: phase === "cover" ? 0 : -20 }}
              transition={{ duration: 0.6, ease: EASE_IN_OUT_QUINT, delay: phase === "cover" ? 0.25 : 0 }}
            >
              <Wordmark className="h-4 w-auto" weight={10} />
            </motion.div>
            <motion.span
              className="eyebrow text-stone"
              initial={{ opacity: 0 }}
              animate={{ opacity: phase === "cover" ? 1 : 0 }}
              transition={{ duration: 0.5, delay: phase === "cover" ? 0.3 : 0 }}
            >
              {label}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </TransitionContext.Provider>
  );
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
