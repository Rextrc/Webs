import type { Metadata } from "next";
import { InquiryForm } from "@/components/contact/InquiryForm";
import { PageHeader } from "@/components/PageHeader";
import { FadeUp } from "@/components/motion/Reveal";
import { inquiry, site, abs } from "@/content/site";
import { categories } from "@/lib/library";

export const metadata: Metadata = {
  title: "Contact",
  description: `Commissions and collaborations with ${site.brand}. Tell ${site.photographer} about your project.`,
  alternates: { canonical: abs("/contact") },
};

export default function ContactPage() {
  const shootTypes = [...new Set([...categories.map((c) => c.name), ...inquiry.shootTypes])];

  return (
    <>
      <PageHeader
        eyebrow="Inquiries"
        title={["Let’s create ", { text: "something.", className: "serif-accent" }]}
      />
      <section className="grid grid-cols-12 gap-x-4 gap-y-20 px-gutter pb-32 sm:gap-x-6 sm:pb-48">
        <FadeUp className="col-span-12 md:col-span-4" delay={0.1}>
          <div className="space-y-10 md:sticky md:top-[calc(var(--nav-h)+2rem)]">
            <p className="max-w-sm text-[1.0625rem] leading-relaxed text-paper/75">
              Tell me about the project: what you have in mind, where and when.
            </p>
            <div>
              <p className="eyebrow mb-3 text-stone">Instagram</p>
              <a
                href={site.instagram.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link-line text-[1.375rem] tracking-[-0.02em]"
              >
                @{site.instagram.handle} ↗
              </a>
            </div>
            {site.email && (
              <div>
                <p className="eyebrow mb-3 text-stone">Email</p>
                <a href={`mailto:${site.email}`} className="link-line text-[1.375rem] tracking-[-0.02em]">
                  {site.email}
                </a>
              </div>
            )}
          </div>
        </FadeUp>
        <FadeUp className="relative col-span-12 md:col-span-7 md:col-start-6" delay={0.2}>
          <InquiryForm shootTypes={shootTypes} budgets={inquiry.budgets} />
        </FadeUp>
      </section>
    </>
  );
}
