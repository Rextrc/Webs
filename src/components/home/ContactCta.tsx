import { Link } from "@/components/providers/TransitionProvider";
import { site } from "@/content/site";

export function ContactCta() {
  return (
    <section aria-labelledby="contact-cta" className="bg-ink px-gutter pb-20 pt-16 sm:pt-24">
      <h2 id="contact-cta" className="display text-[clamp(2.25rem,6vw,4.5rem)]">
        Want your car shot<span className="serif-accent">?</span>
      </h2>
      <p className="mt-4 text-[1.25rem] text-paper/80">Shoot me a text.</p>
      <div className="mt-8 flex flex-wrap gap-4">
        <a
          href={`sms:${site.phone.href}`}
          className="inline-flex min-h-14 items-center rounded-full bg-accent px-8 text-[1.125rem] font-semibold text-white hover:opacity-90"
        >
          Text {site.phone.display}
        </a>
        <a
          href={site.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-14 items-center rounded-full border border-white/30 px-8 text-[1.125rem] font-medium hover:bg-white/10"
        >
          Instagram @{site.instagram.handle}
        </a>
      </div>
    </section>
  );
}
