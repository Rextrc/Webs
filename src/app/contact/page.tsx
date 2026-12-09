import type { Metadata } from "next";
import { abs, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: `Want your car shot? Shoot ${site.brand} a text.`,
  alternates: { canonical: abs("/contact") },
};

export default function ContactPage() {
  return (
    <section className="px-gutter pb-24 pt-[calc(var(--nav-h)+3rem)]">
      <h1 className="display text-[clamp(2.5rem,7vw,5rem)]">
        Want your car shot<span className="serif-accent">?</span>
      </h1>
      <p className="mt-5 text-[1.5rem] leading-snug text-paper/90">Shoot me a text.</p>

      <div className="mt-10 flex max-w-xl flex-col gap-4">
        <a
          href={`sms:${site.phone.href}`}
          className="inline-flex min-h-16 items-center justify-center rounded-full bg-accent px-8 text-[1.25rem] font-semibold text-white hover:opacity-90"
        >
          Text {site.phone.display}
        </a>
        <a
          href={site.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-16 items-center justify-center rounded-full border border-white/30 px-8 text-[1.25rem] font-medium hover:bg-white/10"
        >
          Message @{site.instagram.handle} on Instagram
        </a>
        {site.email && (
          <a
            href={`mailto:${site.email}`}
            className="inline-flex min-h-16 items-center justify-center rounded-full border border-white/30 px-8 text-[1.25rem] font-medium hover:bg-white/10"
          >
            {site.email}
          </a>
        )}
      </div>
    </section>
  );
}
