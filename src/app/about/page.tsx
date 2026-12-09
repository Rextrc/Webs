import type { Metadata } from "next";
import { Photo } from "@/components/media/Photo";
import { Link } from "@/components/providers/TransitionProvider";
import { about, site, abs } from "@/content/site";
import { aboutPhotos, aboutPortrait } from "@/lib/library";

export const metadata: Metadata = {
  title: "About",
  description: `${site.brand} shoots cars.`,
  alternates: { canonical: abs("/about") },
};

export default function AboutPage() {
  const [lead, ...rest] = about.intro;
  const photo = aboutPortrait ?? aboutPhotos[0];

  return (
    <section className="grid grid-cols-1 gap-10 px-gutter pb-24 pt-[calc(var(--nav-h)+3rem)] md:grid-cols-2 md:gap-16">
      <div className="max-w-xl">
        <h1 className="display text-[clamp(2.5rem,7vw,5rem)]">{lead}</h1>
        <div className="mt-8 space-y-4 text-[1.375rem] leading-snug text-paper/90">
          {rest.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-4">
          <Link
            href="/contact"
            className="inline-flex min-h-14 items-center rounded-full bg-accent px-8 text-[1.125rem] font-semibold text-white hover:opacity-90"
          >
            Contact me
          </Link>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-14 items-center rounded-full border border-white/30 px-8 text-[1.125rem] font-medium hover:bg-white/10"
          >
            Instagram @{site.instagram.handle}
          </a>
        </div>
      </div>
      {photo && <Photo photo={photo} preload sizes="(min-width: 768px) 50vw, 100vw" reveal={false} />}
    </section>
  );
}
