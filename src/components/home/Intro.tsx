import { Photo } from "@/components/media/Photo";
import { Parallax } from "@/components/motion/Parallax";
import { FadeUp, SplitReveal } from "@/components/motion/Reveal";
import { Link } from "@/components/providers/TransitionProvider";
import { homepage, site } from "@/content/site";
import type { Photo as PhotoData } from "@/lib/library";

export function Intro({ photo }: { photo?: PhotoData }) {
  const { lead, body } = homepage.intro;
  const name = site.photographer;
  const at = lead.indexOf(name);
  const segments =
    at >= 0
      ? [lead.slice(0, at), { text: name, className: "serif-accent" }, lead.slice(at + name.length)].filter(Boolean)
      : [lead];

  return (
    <section aria-labelledby="intro" className="bg-paper px-gutter py-28 text-ink sm:py-40">
      <div className="grid grid-cols-12 gap-x-4 gap-y-16 sm:gap-x-6">
        <div className="col-span-12 flex flex-col justify-between md:col-span-7">
          <div>
            <p id="intro" className="eyebrow mb-10 text-stone-2">
              About
            </p>
            <SplitReveal
              as="p"
              text={segments}
              className="text-[clamp(2.25rem,5.4vw,5.5rem)] font-normal leading-[0.98] tracking-[-0.04em]"
              stagger={0.035}
            />
          </div>
          <div className="mt-16 grid grid-cols-7 gap-x-4">
            <FadeUp className="col-span-7 sm:col-span-4 sm:col-start-4" delay={0.15}>
              <p className="text-[1.0625rem] leading-relaxed text-ink/70">{body}</p>
              <Link href="/about" className="eyebrow link-line mt-8 inline-block">
                More about {site.brand} →
              </Link>
            </FadeUp>
          </div>
        </div>
        <div className="col-span-9 col-start-4 sm:col-span-6 sm:col-start-7 md:col-span-4 md:col-start-9">
          <Parallax strength={6}>
            <Photo photo={photo} sizes="(min-width: 768px) 33vw, 75vw" slotRatio={4 / 5} slotLabel="Portrait frame" />
          </Parallax>
        </div>
      </div>
    </section>
  );
}
