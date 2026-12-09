import type { HTMLAttributes } from "react";

/** The wordmark: lowercase "olik" with a red full stop, as on olik.app. */
export function Wordmark({ className = "", ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      role="img"
      aria-label="olik"
      className={`inline-block font-display font-bold leading-none tracking-[-0.04em] ${className}`}
      {...props}
    >
      <span aria-hidden>olik</span>
      <span aria-hidden className="text-accent">.</span>
    </span>
  );
}
