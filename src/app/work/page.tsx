import type { Metadata } from "next";
import { abs } from "@/content/site";
import { AllProjects } from "@/components/home/AllProjects";
import { projects, summarize } from "@/lib/library";

export const metadata: Metadata = {
  title: "Cars",
  description: "Car photos by olik.",
  alternates: { canonical: abs("/work") },
};

export default function WorkPage() {
  return (
    <div className="pt-[var(--nav-h)]">
      <AllProjects projects={projects.map(summarize)} />
    </div>
  );
}
