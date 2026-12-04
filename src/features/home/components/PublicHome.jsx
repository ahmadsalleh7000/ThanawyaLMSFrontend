import { useCatalog } from '../../catalog';
import { useHomeMotion } from '../model/useHomeMotion';
import FeaturedCoursesSection from './FeaturedCoursesSection';
import GradeSelectionSection from './GradeSelectionSection';
import HomeHeroSection from './HomeHeroSection';
import LearningJourneySection from './LearningJourneySection';
import { AudienceSection, HomeCallToAction } from './HomeClosingSections';
import WhyAhmedSection from './WhyAhmedSection';
import SubscriptionInstructionsSection from './SubscriptionInstructionsSection';
import '../../../styles/home-motion.css';

export default function PublicHome() {
  const { courses, featuredCourses, evidence, status, error, reload } = useCatalog();
  const homeRef = useHomeMotion();

  return (
    <main className="home-page home-refined" ref={homeRef}>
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
