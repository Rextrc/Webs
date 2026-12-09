import type { ReactNode } from "react";

/**
 * Headings and blocks appear immediately. No hidden-until-scrolled content:
 * everything on the page is always visible and reachable. (These keep the old
 * names so existing pages did not need to change.)
 */
type RevealTag = "p" | "h1" | "h2" | "h3" | "div" | "span";
type Segment = string | { text: string; className?: string };

type SplitRevealProps = {
  text: string | Segment[];
  as?: RevealTag;
  className?: string;
  delay?: number;
  stagger?: number;
  immediate?: boolean;
  play?: boolean;
};

export function SplitReveal({ text, as: Tag = "p", className = "" }: SplitRevealProps) {
  const segments = (typeof text === "string" ? [text] : text).map((s) => (typeof s === "string" ? { text: s } : s));
  return (
    <Tag className={className}>
      {segments.map((s, i) => (s.className ? <span key={i} className={s.className}>{s.text}</span> : s.text))}
    </Tag>
  );
}

type FadeProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: RevealTag;
  play?: boolean;
  immediate?: boolean;
};

export function FadeUp({ children, className, as: Tag = "div" }: FadeProps) {
  return <Tag className={className}>{children}</Tag>;
}
