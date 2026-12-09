import { Link } from "@/components/providers/TransitionProvider";

export default function NotFound() {
  return (
    <section className="flex min-h-[100svh] flex-col justify-end px-gutter pb-16 pt-[var(--nav-h)]">
      <p className="eyebrow mb-8 text-stone">404</p>
      <h1 className="display text-[clamp(2.75rem,7vw,5rem)]">
        Out of <span className="serif-accent">frame.</span>
      </h1>
      <div className="mt-12 flex gap-10">
        <Link href="/" className="eyebrow link-line">Back to index</Link>
        <Link href="/work" className="eyebrow link-line">See the work</Link>
      </div>
    </section>
  );
}
