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
  const { courses, featuredCourses, evidence, status, error, reload } = useCatalog();
  const homeRef = useScrollReveal();

  return (
    <main className="home-page" ref={homeRef}>
      {/* Each child calls useLanguage() internally — no t prop drilling */}
      <HomeHeroSection />
      <GradeSelectionSection courses={courses} catalogReady={status === 'ready'} />
      <FeaturedCoursesSection
        courses={featuredCourses}
        status={status}
        error={error}
        onRetry={reload}
      />
      <SubscriptionInstructionsSection />
      <WhyAhmedSection
        courses={courses}
        evidence={evidence}
        showEvidence={status === 'ready' && courses.length > 0}
      />
      <LearningJourneySection />
      <AudienceSection />
      <HomeCallToAction />
    </main>
  );
}
