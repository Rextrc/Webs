import { ContactCta } from "@/components/home/ContactCta";
import { AllProjects } from "@/components/home/AllProjects";
import { Hero } from "@/components/home/Hero";
import { homepage } from "@/content/site";
import {
  heroPhoto,
  heroPhotoMobile,
  projects as allSeries,
  summarize,
  withContext,
} from "@/lib/library";

export default function HomePage() {
  const heroCaption = heroPhoto ? withContext(heroPhoto).title : undefined;
  return (
    <>
      <Hero photo={heroPhoto} mobilePhoto={heroPhotoMobile} caption={heroCaption} position={homepage.heroPosition} />
      <AllProjects projects={allSeries.map(summarize)} />
      <ContactCta />
    </>
  );
}
