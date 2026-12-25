import { HeroSection } from "@/components/sections/HeroSection";
import { SelectedWorkSection } from "@/components/sections/SelectedWorkSection";
import { FdeProcessSection } from "@/components/sections/FdeProcessSection";
import { DiscourseSection } from "@/components/sections/DiscourseSection";
import { FieldNotesSection } from "@/components/sections/FieldNotesSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getPublishedDiscourse, getPublishedMoments } from "@/lib/content";

export const revalidate = 3600;

export default async function HomePage() {
  const [discourseEntries, storyMoments] = await Promise.all([
    getPublishedDiscourse(),
    getPublishedMoments(),
  ]);

  return (
    <>
      <HeroSection />
      <SelectedWorkSection />
      <FdeProcessSection />
      <DiscourseSection entries={discourseEntries} />
      <FieldNotesSection items={storyMoments} />
      <ContactSection />
    </>
  );
}
