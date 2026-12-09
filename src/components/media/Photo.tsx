"use client";

import { motion } from "framer-motion";
import { usePrefersReducedMotion as useReducedMotion } from "@/lib/use-media";
import Image from "next/image";
import { useState, type CSSProperties, type ReactNode } from "react";
import type { Photo as PhotoData } from "@/lib/library";
import { EASE_OUT_EXPO } from "@/lib/motion";

type PhotoProps = {
  photo?: PhotoData;
  sizes: string;
  className?: string;
  /** "intrinsic" keeps the original aspect ratio. "cover" fills its parent (parent sets the size). */
  mode?: "intrinsic" | "cover";
  /** Clip-path reveal when the image scrolls into view. */
  reveal?: boolean;
  /** Slow scale on hover (for clickable images). */
  hover?: boolean;
  preload?: boolean;
  quality?: 75 | 90;
  /** Aspect ratio used for the empty slot when no photograph is set (width / height). */
  slotRatio?: number;
  slotLabel?: string;
  imageClassName?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

/**
 * Every photograph on the site goes through here: original aspect ratio, blur-up
 * from the generated placeholder, a curtain reveal and an unhurried hover scale.
 * When a slot has no photograph yet it renders an honest empty plate, never a stand-in.
 */
export function Photo({
  photo,
  sizes,
  className = "",
  mode = "intrinsic",
  reveal = true,
  hover = false,
  preload = false,
  quality = 75,
  slotRatio = 4 / 5,
  slotLabel,
  imageClassName = "",
  style,
  children,
}: PhotoProps) {
  const reduced = useReducedMotion();
  const [loaded, setLoaded] = useState(false);
  const ratio = photo ? photo.width / photo.height : slotRatio;
  const animateReveal = reveal;

  const frameStyle: CSSProperties =
    mode === "intrinsic" ? { aspectRatio: String(ratio), ...style } : { ...style };

  return (
    <motion.div
      className={`group/photo relative overflow-hidden ${mode === "cover" ? "h-full w-full" : "w-full"} ${className}`}
      style={{ ...frameStyle, backgroundColor: photo?.color ?? "var(--color-ink-3)" }}
      initial={animateReveal ? { clipPath: "inset(12% 6% 12% 6%)", opacity: 0 } : false}
      whileInView={animateReveal ? { clipPath: "inset(0% 0% 0% 0%)", opacity: 1 } : undefined}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: reduced ? 0 : 1.4, ease: EASE_OUT_EXPO }}
    >
      {photo ? (
        <motion.div
          className="absolute inset-0"
          initial={animateReveal ? { scale: 1.18 } : false}
          whileInView={animateReveal ? { scale: 1 } : undefined}
          viewport={{ once: true, margin: "0px 0px -8% 0px" }}
          transition={{ duration: reduced ? 0 : 1.8, ease: EASE_OUT_EXPO }}
        >
          <Image
            src={photo.src}
            alt={photo.alt}
            fill
            sizes={sizes}
            quality={quality}
            preload={preload}
            placeholder="blur"
            blurDataURL={photo.blurDataURL}
            onLoad={() => setLoaded(true)}
            draggable={false}
            className={`object-cover transition-[transform,opacity,filter] duration-[1400ms] ease-[var(--ease-out-expo)] ${
              hover ? "group-hover/photo:scale-[1.045]" : ""
            } ${loaded ? "opacity-100 blur-0" : "opacity-90 blur-[2px]"} ${imageClassName}`}
          />
        </motion.div>
      ) : (
        <EmptyPlate label={slotLabel} />
      )}
      {children}
    </motion.div>
  );
}

export function EmptyPlate({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`absolute inset-0 flex flex-col justify-between bg-ink-3 p-4 text-stone-2 sm:p-5 ${className}`}>
      <svg className="absolute inset-0 h-full w-full" aria-hidden>
        <line x1="0" y1="0" x2="100%" y2="100%" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
        <line x1="100%" y1="0" x2="0" y2="100%" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      </svg>
      <span className="eyebrow relative">Awaiting photograph</span>
      {label && <span className="eyebrow relative self-end text-right">{label}</span>}
    </div>
  );
}
