import type { Metadata } from "next";
import { ContactCta } from "@/components/home/ContactCta";
import { PageHeader } from "@/components/PageHeader";
import { Photo } from "@/components/media/Photo";
import { Parallax } from "@/components/motion/Parallax";
import { FadeUp, SplitReveal } from "@/components/motion/Reveal";
import { about, site, abs } from "@/content/site";
import { aboutPhotos, aboutPortrait } from "@/lib/library";

export const metadata: Metadata = {
  title: "About",
  description: `${site.photographer} is the photographer behind ${site.brand}.`,
  alternates: { canonical: abs("/about") },
};

export default function AboutPage() {
  const [lead, ...rest] = about.intro;
  const [first, second, third] = aboutPhotos;
  const name = about.headline.split(" ");
  const title = name.length > 1 ? [`${name.slice(0, -1).join(" ")} `, { text: name.at(-1)!, className: "serif-accent" }] : about.headline;

  return (
    <>
      <PageHeader eyebrow={`About ${site.brand}`} title={title} />

      <section className="grid grid-cols-12 gap-x-4 gap-y-16 px-gutter pb-28 sm:gap-x-6 sm:pb-40">
        <div className="col-span-10 sm:col-span-6 md:col-span-4">
          <Parallax strength={5}>
            <Photo
              photo={aboutPortrait ?? first}
              preload
              sizes="(min-width: 768px) 33vw, (min-width: 640px) 50vw, 85vw"
              slotRatio={4 / 5}
              slotLabel="Portrait"
            />
          </Parallax>
        </div>
        <div className="col-span-12 md:col-span-6 md:col-start-7 md:pt-[6vw]">
          <SplitReveal
            text={lead}
            className="text-[clamp(1.875rem,3.6vw,3.5rem)] leading-[1.04] tracking-[-0.035em]"
            stagger={0.03}
          />
          <div className="mt-12 space-y-6 sm:mt-16 sm:pl-[16%]">
            {rest.map((p, i) => (
              <FadeUp key={i} delay={0.1 * i}>
                <p className="text-[1.0625rem] leading-relaxed text-paper/75">{p}</p>
              </FadeUp>
            ))}
            <FadeUp delay={0.3}>
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="eyebrow link-line mt-6 inline-block"
              >
                Instagram @{site.instagram.handle} ↗
              </a>
            </FadeUp>
          </div>
        </div>
      </section>

      <section aria-label="Selected photographs" className="grid grid-cols-12 items-start gap-x-4 gap-y-16 px-gutter sm:gap-x-6">
        <div className="col-span-12 md:col-span-7">
          <Parallax strength={3}>
            <Photo photo={aboutPortrait ? first : second} sizes="(min-width: 768px) 58vw, 100vw" slotRatio={3 / 2} />
          </Parallax>
        </div>
        <div className="col-span-8 col-start-5 md:col-span-4 md:col-start-9 md:mt-[18vw]">
          <Parallax strength={9}>
            <Photo photo={aboutPortrait ? second : third} sizes="(min-width: 768px) 33vw, 66vw" slotRatio={4 / 5} />
          </Parallax>
        </div>
        {aboutPortrait && third && (
          <div className="col-span-10 col-start-2 md:col-span-5 md:col-start-3">
            <Parallax strength={5}>
              <Photo photo={third} sizes="(min-width: 768px) 42vw, 85vw" />
            </Parallax>
          </div>
        )}
      </section>

      <ContactCta />
    </>
  );
}
