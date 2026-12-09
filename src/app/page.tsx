import { ContactCta } from "@/components/home/ContactCta";
import { FeaturedProjects } from "@/components/home/FeaturedProjects";
import { Hero } from "@/components/home/Hero";
import { homepage } from "@/content/site";
import { Intro } from "@/components/home/Intro";
import { SelectedWork } from "@/components/home/SelectedWork";
import {
  featuredProjects,
  heroPhoto,
  heroPhotoMobile,
  introPhoto,
  selectedWork,
  summarize,
  withContext,
} from "@/lib/library";

export default function HomePage() {
  const heroCaption = heroPhoto ? withContext(heroPhoto).title : undefined;
  return (
    <>
      <Hero photo={heroPhoto} mobilePhoto={heroPhotoMobile} caption={heroCaption} position={homepage.heroPosition} />
      <SelectedWork items={selectedWork.map(withContext)} />
      <Intro photo={introPhoto} />
      <FeaturedProjects projects={featuredProjects.map(summarize)} />
      <ContactCta />
    </>
  );
}
