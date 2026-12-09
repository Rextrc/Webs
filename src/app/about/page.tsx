import type { Metadata } from "next";
import { Photo } from "@/components/media/Photo";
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
          <a
            href={`sms:${site.phone.href}`}
            className="inline-flex min-h-12 items-center rounded-lg bg-white px-5 text-[1rem] font-medium text-black hover:bg-white/90"
          >
            Text {site.phone.display}
          </a>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center rounded-lg border border-white/25 px-5 text-[1rem] hover:bg-white/10"
          >
            Instagram @{site.instagram.handle}
          </a>
        </div>
      </div>
      {photo && <Photo photo={photo} preload sizes="(min-width: 768px) 50vw, 100vw" reveal={false} />}
    </section>
  );
}
