"use client";

import { AnimatePresence, motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { wordmarkGeometry } from "@/components/brand/Wordmark";
import { useSiteTransition } from "@/components/providers/TransitionProvider";
import { EASE_IN_OUT_QUINT, EASE_OUT_EXPO } from "@/lib/motion";

const SESSION_KEY = "olik:intro";
const MIN_DURATION = 1.7;
const MAX_WAIT = 3500;

/**
 * Intro loader, once per browser session. An inline script in the document head
 * marks <html data-intro="seen"> before first paint on repeat visits, so the
 * overlay never flashes. Without JavaScript it is hidden by a <noscript> style.
 */
export function Loader() {
  const { setIntroDone } = useSiteTransition();
  const [visible, setVisible] = useState(true);
  // Set before first paint by the inline script in the root layout.
  const seen = useSyncExternalStore(
    () => () => {},
    () => document.documentElement.dataset.intro === "seen",
    () => false,
  );
  const progress = useMotionValue(0);
  const counter = useTransform(progress, (v) => String(Math.round(v)).padStart(3, "0"));
  const bar = useTransform(progress, [0, 100], [0, 1]);
  const g = wordmarkGeometry(7);
  const letters = [g.o, g.l, g.i, [g.k, g.chevron].join(" ")];

  useEffect(() => {
    const html = document.documentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (seen || reduced) {
      html.dataset.intro = "seen";
      setIntroDone(true);
      return;
    }

    let cancelled = false;
    const ready = Promise.race([
      Promise.all([
        document.fonts?.ready,
        document.readyState === "complete"
          ? Promise.resolve()
          : new Promise((r) => window.addEventListener("load", r, { once: true })),
      ]),
      new Promise((r) => setTimeout(r, MAX_WAIT)),
    ]);

    const first = animate(progress, 82, { duration: MIN_DURATION, ease: [0.45, 0, 0.2, 1] });
    Promise.all([first.finished, ready]).then(() => {
      if (cancelled) return;
      animate(progress, 100, { duration: 0.45, ease: EASE_OUT_EXPO }).finished.then(() => {
        if (cancelled) return;
        try {
          sessionStorage.setItem(SESSION_KEY, "1");
        } catch {}
        html.dataset.intro = "seen";
        setVisible(false);
        setIntroDone(true);
      });
    });

    return () => {
      cancelled = true;
      first.stop();
    };
  }, [progress, setIntroDone, seen]);

  return (
    <AnimatePresence>
      {visible && !seen && (
        <motion.div
          key="loader"
          className="olik-loader fixed inset-0 z-[80] flex flex-col bg-ink text-paper"
          exit={{ clipPath: "inset(0% 0% 100% 0%)" }}
          initial={{ clipPath: "inset(0% 0% 0% 0%)" }}
          transition={{ duration: 1.1, ease: EASE_IN_OUT_QUINT }}
          role="status"
          aria-label="Loading OLIK"
        >
          <div className="flex flex-1 items-center justify-center px-gutter">
            <svg
              viewBox={`0 -1.5 ${g.width} 103`}
              className="w-[min(62vw,34rem)] overflow-visible"
              fill="currentColor"
              fillRule="evenodd"
              aria-hidden
            >
              <defs>
                <clipPath id="loader-clip">
                  <rect x="-4" y="-2" width={g.width + 8} height="104" />
                </clipPath>
              </defs>
              <g clipPath="url(#loader-clip)">
                {letters.map((d, i) => (
                  <motion.path
                    key={i}
                    d={d}
                    initial={{ y: 110 }}
                    animate={{ y: 0 }}
                    transition={{ duration: 1.2, delay: 0.15 + i * 0.09, ease: EASE_OUT_EXPO }}
                  />
                ))}
              </g>
            </svg>
          </div>
          <div className="flex items-end justify-between px-gutter pb-[var(--gutter)]">
            <motion.span
              className="eyebrow text-stone"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5, duration: 0.8 }}
            >
              Photography by Oliver Klein
            </motion.span>
            <motion.span className="eyebrow tabular-nums text-paper">{counter}</motion.span>
          </div>
          <motion.div
            className="absolute bottom-0 left-0 h-px w-full origin-left bg-paper/60"
            style={{ scaleX: bar }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
