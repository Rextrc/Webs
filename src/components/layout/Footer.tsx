import { Wordmark } from "@/components/brand/Wordmark";
import { BackToTop } from "@/components/layout/BackToTop";
import { Link } from "@/components/providers/TransitionProvider";
import { site } from "@/content/site";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative overflow-hidden bg-ink px-gutter pt-24 text-paper sm:pt-32">
      <div className="grid grid-cols-2 gap-y-10 border-t border-line pt-8 md:grid-cols-12">
        <div className="col-span-2 md:col-span-5">
          <p className="eyebrow mb-4 text-stone">Follow</p>
          <a
            href={site.instagram.url}
            target="_blank"
            rel="noopener noreferrer"
            className="link-line text-[clamp(1.5rem,3vw,2.25rem)] tracking-[-0.03em]"
          >
            @{site.instagram.handle}
          </a>
        </div>
        <nav aria-label="Footer" className="md:col-span-3 md:col-start-7">
          <p className="eyebrow mb-4 text-stone">Index</p>
          <ul className="space-y-2 text-[0.9375rem]">
            <li><Link href="/work" className="link-line">Work</Link></li>
            <li><Link href="/about" className="link-line">About</Link></li>
            <li><Link href="/contact" className="link-line">Contact</Link></li>
          </ul>
        </nav>
        <div className="flex flex-col items-end justify-between md:col-span-3 md:col-start-10">
          <BackToTop />
        </div>
      </div>

      <div className="mt-20 sm:mt-28">
        <Wordmark className="h-auto w-full text-paper" weight={6} aria-hidden title="" />
      </div>

      <div className="flex flex-col gap-2 py-6 text-stone sm:flex-row sm:items-center sm:justify-between">
        <p className="eyebrow">© {year} {site.brand}. All photographs by {site.photographer}.</p>
        <p className="eyebrow">All rights reserved</p>
      </div>
    </footer>
  );
}
