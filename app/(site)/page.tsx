import { getProjects } from '@/lib/projects';
import HeroSection from '@/components/portfolio/HeroSection';
import Marquee from '@/components/portfolio/Marquee';
import ProjectsOverview from '@/components/portfolio/ProjectsOverview';
import AboutSection from '@/components/portfolio/AboutSection';
import ContactSection from '@/components/portfolio/ContactSection';
import HashScroll from '@/components/site/HashScroll';

// Re-fetch projects from Firestore at most once a minute, so admin changes show up quickly
export const revalidate = 60;

export default async function HomePage() {
  const projects = await getProjects();

  return (
    <>
      <HashScroll />
      <HeroSection />
      <Marquee />
      <ProjectsOverview projects={projects} />
      <AboutSection />
      <ContactSection />
    </>
  );
}
