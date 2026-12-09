import type { ReactNode } from "react";
import { SplitReveal, FadeUp } from "@/components/motion/Reveal";

type Segment = string | { text: string; className?: string };

export function PageHeader({
  eyebrow,
  title,
  aside,
}: {
  eyebrow: string;
  title: string | Segment[];
  aside?: ReactNode;
}) {
  return (
    <header className="grid grid-cols-12 items-end gap-x-4 gap-y-10 px-gutter pb-16 pt-[calc(var(--nav-h)+5rem)] sm:pb-24 sm:pt-[calc(var(--nav-h)+9rem)]">
      <div className="col-span-12 md:col-span-9">
        <FadeUp immediate delay={0.25}>
          <p className="eyebrow mb-8 text-stone">{eyebrow}</p>
        </FadeUp>
        <SplitReveal as="h1" immediate delay={0.3} text={title} className="display text-[clamp(2.75rem,7vw,5.5rem)]" />
      </div>
      {aside && (
        <FadeUp immediate delay={0.6} className="col-span-12 md:col-span-3">
          {aside}
        </FadeUp>
      )}
    </header>
  );
}
