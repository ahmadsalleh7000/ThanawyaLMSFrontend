import { useCatalog } from '../../catalog';
import { useHomeMotion } from '../model/useHomeMotion';
import useAsyncResource from '../../../shared/hooks/useAsyncResource';
import { lmsApi } from '../../../shared/api/lmsApi';
import FeaturedCoursesSection from './FeaturedCoursesSection';
import GradeSelectionSection from './GradeSelectionSection';
import HomeHeroSection from './HomeHeroSection';
import { AudienceSection, HomeCallToAction } from './HomeClosingSections';
import WhyAhmedSection from './WhyAhmedSection';
import SubscriptionInstructionsSection from './SubscriptionInstructionsSection';
import '../../../styles/home-motion.css';
import '../../../styles/home-conversion.css';

const loadRegistrationOptions = () => lmsApi.registrationOptions();

/**
 * Built for sign-ups: one main action (register & subscribe), prices right after the hero,
 * a free lesson as the second action, then the reasons to trust it.
 */
export default function PublicHome() {
  const { courses, featuredCourses, evidence, status, error, reload } = useCatalog();
  const plans = useAsyncResource(loadRegistrationOptions);
  const homeRef = useHomeMotion();
  const previewCourse = courses.find((course) =>
    course.lessons?.some((lesson) => lesson.preview),
  );
  const previewHref = previewCourse ? `/course-preview/${previewCourse.id}` : '/courses';

  return (
    <main className="home-page home-refined home-conversion" ref={homeRef}>
      {/* Each child calls useLanguage() internally — no t prop drilling */}
      <HomeHeroSection
        plans={plans.data?.plans}
        paymentMethods={plans.data?.paymentMethods}
        previewHref={previewHref}
      />
      <SubscriptionInstructionsSection
        status={plans.status}
        options={plans.data}
        onRetry={plans.reload}
      />
      <GradeSelectionSection courses={courses} catalogReady={status === 'ready'} />
      <FeaturedCoursesSection
        courses={featuredCourses}
        status={status}
        error={error}
        onRetry={reload}
      />
      <WhyAhmedSection
        evidence={evidence}
        showEvidence={status === 'ready' && courses.length > 0}
        previewHref={previewHref}
      />
      <AudienceSection />
      <HomeCallToAction previewHref={previewHref} />
    </main>
  );
}
