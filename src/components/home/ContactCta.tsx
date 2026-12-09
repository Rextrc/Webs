import { SplitReveal, FadeUp } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import { site } from "@/content/site";

export function ContactCta() {
  return (
    <section aria-labelledby="contact-cta" className="relative bg-ink px-gutter pb-10 pt-32 sm:pt-48">
      <p className="eyebrow mb-10 text-stone">Commissions and collaborations</p>
      <Link href="/contact" className="group block" aria-label="Let's create something. Start an inquiry.">
        <SplitReveal
          as="h2"
          text={["Let’s create ", { text: "something.", className: "serif-accent" }]}
          className="display text-[clamp(3.75rem,13.5vw,15rem)] transition-opacity duration-700 group-hover:opacity-80"
          stagger={0.08}
        />
      </Link>
      <FadeUp className="mt-14 grid grid-cols-12 gap-x-4 gap-y-6" delay={0.2}>
        <div className="col-span-12 sm:col-span-6 md:col-span-4">
          <Link href="/contact" className="group inline-flex items-center gap-4 border-b border-paper pb-2 text-[1.0625rem]">
            Start an inquiry
            <span className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:translate-x-2">→</span>
          </Link>
        </div>
        <div className="col-span-12 sm:col-span-6 md:col-span-4 md:col-start-9">
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-4 border-b border-line pb-2 text-[1.0625rem] text-paper/80 hover:text-paper"
          >
            Instagram @{site.instagram.handle}
            <span className="transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-y-1 group-hover:translate-x-1">↗</span>
          </a>
        </div>
      </FadeUp>
    </section>
  );
}
