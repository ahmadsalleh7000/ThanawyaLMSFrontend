import { useCatalog } from '../../catalog';
import { useScrollReveal } from '../../../shared/hooks/useScrollReveal';
import FeaturedCoursesSection from './FeaturedCoursesSection';
import GradeSelectionSection from './GradeSelectionSection';
import HomeHeroSection from './HomeHeroSection';
import LearningJourneySection from './LearningJourneySection';
import { AudienceSection, HomeCallToAction } from './HomeClosingSections';
import WhyAhmedSection from './WhyAhmedSection';
import SubscriptionInstructionsSection from './SubscriptionInstructionsSection';

export default function PublicHome() {
  const { courses, featuredCourses, evidence } = useCatalog();
  const homeRef = useScrollReveal();

  return (
    <main className="home-page" ref={homeRef}>
      {/* Each child calls useLanguage() internally — no t prop drilling */}
      <HomeHeroSection />
      <GradeSelectionSection courses={courses} />
      <FeaturedCoursesSection courses={featuredCourses} />
      <SubscriptionInstructionsSection />
      <WhyAhmedSection courses={courses} evidence={evidence} />
      <LearningJourneySection />
      <AudienceSection />
      <HomeCallToAction />
    </main>
  );
}
