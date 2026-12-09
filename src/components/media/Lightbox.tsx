"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import { useLenis } from "lenis/react";
import Image from "next/image";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@/components/providers/TransitionProvider";
import type { Photo } from "@/lib/library";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { useIsClient } from "@/lib/use-media";

export type LightboxItem = Photo & { title?: string; href?: string };

type LightboxProps = {
  items: LightboxItem[];
  index: number | null;
  onClose: () => void;
  onChange: (index: number) => void;
};

const ZOOM = 2.25;
const pad = (n: number) => String(n).padStart(2, "0");

export function Lightbox({ items, index, onClose, onChange }: LightboxProps) {
  const mounted = useIsClient();
  if (!mounted) return null;
  return createPortal(
    <AnimatePresence>
      {index !== null && items[index] && (
        <LightboxDialog items={items} index={index} onClose={onClose} onChange={onChange} />
      )}
    </AnimatePresence>,
    document.body,
  );
}

function LightboxDialog({ items, index, onClose, onChange }: LightboxProps & { index: number }) {
  const reduced = useReducedMotion();
  const lenis = useLenis();
  const dialog = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [direction, setDirection] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });
  const photo = items[index];
  const total = items.length;

  const go = useCallback(
    (delta: number) => {
      if (total < 2) return;
      setZoomed(false);
      setDirection(delta);
      onChange((index + delta + total) % total);
    },
    [index, total, onChange],
  );

  // Lock page scroll, remember focus, restore it on close.
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    lenis?.stop();
    const html = document.documentElement;
    const overflow = html.style.overflow;
    html.style.overflow = "hidden";
    dialog.current?.focus();
    return () => {
      html.style.overflow = overflow;
      lenis?.start();
      previous?.focus?.({ preventScroll: true });
    };
  }, [lenis]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (zoomed) setZoomed(false);
        else onClose();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        go(1);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        go(-1);
      } else if (e.key === "Tab" && dialog.current) {
        const focusable = dialog.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, onClose, zoomed]);

  useLayoutEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => setStageSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Size of the photograph when fitted into the stage, original aspect ratio intact.
  const ratio = photo.width / photo.height;
  const fitW = stageSize.w && stageSize.h ? Math.min(stageSize.w, stageSize.h * ratio) : 0;
  const fitH = fitW / ratio;
  const constraints = {
    left: -Math.max(0, (fitW * ZOOM - stageSize.w) / 2),
    right: Math.max(0, (fitW * ZOOM - stageSize.w) / 2),
    top: -Math.max(0, (fitH * ZOOM - stageSize.h) / 2),
    bottom: Math.max(0, (fitH * ZOOM - stageSize.h) / 2),
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (zoomed) return;
    const power = info.offset.x + info.velocity.x * 0.2;
    if (power < -90) go(1);
    else if (power > 90) go(-1);
  };

  const neighbours = total > 1 ? [items[(index + 1) % total], items[(index - 1 + total) % total]] : [];

  return (
    <motion.div
      ref={dialog}
      role="dialog"
      aria-modal="true"
      aria-label="Photograph viewer"
      tabIndex={-1}
      data-lenis-prevent
      className="fixed inset-0 z-[75] flex flex-col bg-ink text-paper outline-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reduced ? 0 : 0.5, ease: EASE_OUT_EXPO }}
    >
      <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between gap-6 px-gutter">
        <p className="eyebrow tabular-nums" aria-live="polite">
          <span className="sr-only">Photograph </span>
          {pad(index + 1)}
          <span className="mx-2 text-stone-2">/</span>
          <span className="text-stone">{pad(total)}</span>
        </p>
        <div className="hidden min-w-0 flex-1 justify-center sm:flex">
          {photo.title && (
            photo.href ? (
              <Link href={photo.href} className="eyebrow link-line truncate" onClick={onClose}>
                {photo.title}
              </Link>
            ) : (
              <span className="eyebrow truncate">{photo.title}</span>
            )
          )}
        </div>
        <div className="flex items-center gap-6">
          <button
            type="button"
            className="eyebrow link-line"
            onClick={() => setZoomed((z) => !z)}
            aria-pressed={zoomed}
          >
            {zoomed ? "Fit" : "Zoom"}
          </button>
          <button type="button" className="eyebrow link-line" onClick={onClose}>
            Close
          </button>
        </div>
      </div>

      <div ref={stage} className="relative mx-gutter min-h-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={photo.id}
            custom={direction}
            className="absolute inset-0 flex items-center justify-center"
            variants={{
              enter: (d: number) => ({ opacity: 0, x: reduced ? 0 : `${d * 6}%` }),
              center: { opacity: 1, x: 0 },
              exit: (d: number) => ({ opacity: 0, x: reduced ? 0 : `${d * -6}%` }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: reduced ? 0 : 0.8, ease: EASE_OUT_EXPO }}
          >
            <motion.div
              className={`relative ${zoomed ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"} touch-pan-y`}
              style={{ width: fitW || "100%", height: fitH || "100%", backgroundColor: photo.color }}
              drag={zoomed ? true : total > 1 ? "x" : false}
              dragConstraints={zoomed ? constraints : { left: 0, right: 0 }}
              dragElastic={zoomed ? 0.05 : 0.18}
              dragMomentum={zoomed}
              onDragEnd={onDragEnd}
              animate={{ scale: zoomed ? ZOOM : 1, ...(zoomed ? {} : { x: 0, y: 0 }) }}
              transition={{ duration: reduced ? 0 : 0.7, ease: EASE_OUT_EXPO }}
              onTap={(event) => {
                // Toggle zoom on click with a mouse; on touch, double tap feels wrong next to swipe.
                if ((event as PointerEvent).pointerType === "mouse") setZoomed((z) => !z);
              }}
            >
              <Image
                src={photo.src}
                alt={photo.alt}
                fill
                sizes={zoomed ? "250vw" : "100vw"}
                quality={90}
                placeholder="blur"
                blurDataURL={photo.blurDataURL}
                draggable={false}
                className="pointer-events-none select-none object-contain"
              />
            </motion.div>
          </motion.div>
        </AnimatePresence>

        {total > 1 && !zoomed && (
          <>
            <button
              type="button"
              aria-label="Previous photograph"
              onClick={() => go(-1)}
              className="group absolute inset-y-0 left-0 hidden w-[18%] items-center justify-start md:flex"
            >
              <span className="eyebrow -translate-x-2 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                ← Prev
              </span>
            </button>
            <button
              type="button"
              aria-label="Next photograph"
              onClick={() => go(1)}
              className="group absolute inset-y-0 right-0 hidden w-[18%] items-center justify-end md:flex"
            >
              <span className="eyebrow translate-x-2 opacity-0 transition duration-500 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:opacity-100">
                Next →
              </span>
            </button>
          </>
        )}
      </div>

      <div className="flex h-[calc(var(--nav-h)+0.5rem)] shrink-0 items-center justify-between gap-4 px-gutter">
        <p className="eyebrow min-w-0 truncate text-stone">
          {photo.caption || photo.category || photo.title || ""}
        </p>
        {total > 1 && (
          <div className="flex items-center gap-6 md:hidden">
            <button type="button" className="eyebrow p-2" onClick={() => go(-1)} aria-label="Previous photograph">
              ←
            </button>
            <button type="button" className="eyebrow p-2" onClick={() => go(1)} aria-label="Next photograph">
              →
            </button>
          </div>
        )}
        <div className="hidden h-px w-40 bg-line md:block" aria-hidden>
          <motion.div
            className="h-px origin-left bg-paper"
            animate={{ scaleX: (index + 1) / total }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
          />
        </div>
      </div>

      {/* Warm the cache for the neighbouring frames. */}
      <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0" aria-hidden>
        {neighbours.map((n) => (
          <Image key={n.id} src={n.src} alt="" width={n.width} height={n.height} sizes="100vw" quality={90} loading="eager" />
        ))}
      </div>
    </motion.div>
  );
}
