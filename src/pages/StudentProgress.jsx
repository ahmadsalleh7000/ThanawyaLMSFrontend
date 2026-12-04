import { useEffect, useState } from 'react';
import { lmsApi } from '../shared/api/lmsApi';
import { isDemoMode } from '../shared/api/repository';
import { getAssessmentResult } from '../features/assessment/model/assessmentResult';
import { Link, useParams } from 'react-router-dom';
import { useCatalog } from '../features/catalog';
import { useLearning } from '../features/learning';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import { EmptyState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';

const copy = {
  en: {
    back: 'Back to dashboard',
    eyebrow: 'Progress and achievements',
    title: 'Your progress in {course}',
    subtitle: 'See what you completed, what comes next, and how close you are to your certificate.',
    continue: 'Continue next lesson',
    review: 'Review course',
    overall: 'Course progress',
    complete: 'Complete',
    lessonsDone: 'Lessons completed',
    remaining: 'Lessons remaining',
    learningTime: 'Course duration',
    roadmap: 'Learning roadmap',
    roadmapTitle: 'Your lesson journey',
    current: 'Next lesson',
    completed: 'Completed',
    upcoming: 'Upcoming',
    openLesson: 'Open lesson',
    achievements: 'Achievements',
    achievementsTitle: 'Milestones you have earned',
    firstStep: 'First step',
    firstStepText: 'Complete your first lesson.',
    halfway: 'Halfway there',
    halfwayText: 'Complete at least half the course.',
    finisher: 'Course finisher',
    finisherText: 'Complete every lesson.',
    earned: 'Earned',
    locked: 'Locked',
    certificate: 'Certificate readiness',
    ready: 'Your certificate is ready',
    readyText: 'You completed every lesson in this course.',
    notReady: '{count} lessons left to unlock your certificate.',
    viewCertificate: 'View certificate',
    requirements: 'Completion requirement',
    requirementText: 'Complete every lesson and pass the assessment',
    next: 'Recommended next step',
    nextTitle: 'Keep your momentum',
    nextText: 'Continue with {lesson}.',
    doneTitle: 'Course completed',
    doneText: 'Excellent work. Check your understanding with the course assessment.',
    assessment: 'Start assessment',
    noLessons: 'This course does not contain lessons yet.',
  },
  ar: {
    back: 'العودة إلى لوحة التحكم',
    eyebrow: 'التقدم والإنجازات',
    title: 'تقدمك في {course}',
    subtitle: 'تابع ما أنجزته، وخطوتك التالية، ومدى قربك من الشهادة.',
    continue: 'تابع الدرس التالي',
    review: 'راجع الدورة',
    overall: 'تقدم الدورة',
    complete: 'مكتمل',
    lessonsDone: 'دروس مكتملة',
    remaining: 'دروس متبقية',
    learningTime: 'مدة الدورة',
    roadmap: 'خريطة التعلم',
    roadmapTitle: 'رحلة دروسك',
    current: 'الدرس التالي',
    completed: 'مكتمل',
    upcoming: 'قادم',
    openLesson: 'افتح الدرس',
    achievements: 'الإنجازات',
    achievementsTitle: 'محطات حققتها',
    firstStep: 'الخطوة الأولى',
    firstStepText: 'أكمل درسك الأول.',
    halfway: 'منتصف الطريق',
    halfwayText: 'أكمل نصف الدورة على الأقل.',
    finisher: 'إتمام الدورة',
    finisherText: 'أكمل جميع الدروس.',
    earned: 'تم تحقيقه',
    locked: 'لم يتحقق',
    certificate: 'جاهزية الشهادة',
    ready: 'شهادتك جاهزة',
    readyText: 'لقد أكملت جميع دروس هذه الدورة.',
    notReady: 'تبقى {count} دروس لفتح شهادتك.',
    viewCertificate: 'عرض الشهادة',
    requirements: 'شرط الحصول عليها',
    requirementText: 'إكمال جميع الدروس واجتياز التقييم',
    next: 'خطوتك المقترحة',
    nextTitle: 'حافظ على تقدمك',
    nextText: 'تابع مع درس {lesson}.',
    doneTitle: 'أكملت الدورة',
    doneText: 'عمل رائع. اختبر فهمك من خلال تقييم الدورة.',
    assessment: 'ابدأ التقييم',
    noLessons: 'لا تحتوي هذه الدورة على دروس حتى الآن.',
  },
};

function Stat({ icon, value, label }) {
  return (
    <article className="progress-stat">
      <span>
        <Icon name={icon} />
      </span>
      <div>
        <strong>{value}</strong>
        <small>{label}</small>
      </div>
    </article>
  );
}

export default function StudentProgress() {
  const { id } = useParams();
  const { language } = useLanguage();
  const { getCourseById } = useCatalog();
  const { getCourseProgress, completedLessons } = useLearning();
  const course = getCourseById(id);
  const text = copy[language] || copy.en;
  const [eligibility, setEligibility] = useState(null);
  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    lmsApi
      .certificateStatus(id)
      .then((data) => {
        if (active) setEligibility(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [id]);

  if (!course)
    return <EmptyState message={language === 'ar' ? 'الدورة غير موجودة.' : 'Course not found.'} />;

  const lessons = course.lessons || [];
  if (!lessons.length) return <EmptyState message={text.noLessons} />;
  const completedIds = completedLessons[id] || [];
  const completedCount = lessons.filter((lesson) => completedIds.includes(lesson.id)).length;
  const remainingCount = Math.max(lessons.length - completedCount, 0);
  const progress = getCourseProgress(id);
  const isComplete = progress === 100;
  const certificateReady = isDemoMode
    ? isComplete && getAssessmentResult(id)?.passed
    : Boolean(eligibility?.certificateId);
  const nextLesson = lessons.find((lesson) => !lesson.locked && !completedIds.includes(lesson.id));
  const courseTitle = localizeContent(course, 'title', language);
  const milestones = [
    {
      icon: 'check',
      title: text.firstStep,
      description: text.firstStepText,
      earned: completedCount >= 1,
    },
    { icon: 'chart', title: text.halfway, description: text.halfwayText, earned: progress >= 50 },
    { icon: 'award', title: text.finisher, description: text.finisherText, earned: isComplete },
  ];

  return (
    <main className="progress-page container page" aria-labelledby="progress-page-title">
      <Link className="progress-back-link" to="/dashboard">
        <Icon name="arrow" size={16} className="back-directional-icon" />
        {text.back}
      </Link>

      <section className="progress-hero">
        <div className="progress-hero-copy">
          <span className="progress-eyebrow">
            <Icon name="chart" size={17} />
            {text.eyebrow}
          </span>
          <h1 id="progress-page-title">{text.title.replace('{course}', courseTitle)}</h1>
          <p>{text.subtitle}</p>
          <div className="progress-hero-actions">
            <Link
              className="button button-primary"
              to={`/course-player/${id}${nextLesson ? `?lesson=${nextLesson.id}` : ''}`}
            >
              {isComplete ? text.review : text.continue}
              <Icon name="arrow" size={17} className="directional-icon" />
            </Link>
          </div>
        </div>
        <div className="progress-hero-meter">
          <div
            className="progress-hero-ring"
            role="progressbar"
            aria-label={text.overall}
            aria-valuemin="0"
            aria-valuemax="100"
            aria-valuenow={progress}
            style={{ '--course-progress': `${progress * 3.6}deg` }}
          >
            <strong>{progress}%</strong>
          </div>
          <div>
            <span>{text.overall}</span>
            <strong>
              {completedCount}/{lessons.length}
            </strong>
            <small>{text.complete}</small>
          </div>
        </div>
      </section>

      <section className="progress-stats" aria-label={text.overall}>
        <Stat icon="check" value={completedCount} label={text.lessonsDone} />
        <Stat icon="book" value={remainingCount} label={text.remaining} />
        <Stat icon="clock" value={course.duration} label={text.learningTime} />
      </section>

      <div className="progress-content-grid">
        <section className="progress-panel progress-roadmap" aria-labelledby="roadmap-title">
          <header className="progress-section-heading">
            <span>{text.roadmap}</span>
            <h2 id="roadmap-title">{text.roadmapTitle}</h2>
          </header>
          <ol>
            {lessons.map((lesson, index) => {
              const done = completedIds.includes(lesson.id);
              const current = nextLesson?.id === lesson.id;
              const status = done ? text.completed : current ? text.current : text.upcoming;
              return (
                <li key={lesson.id} className={done ? 'is-complete' : current ? 'is-current' : ''}>
                  <span className="progress-lesson-marker">
                    {done ? <Icon name="check" size={16} /> : String(index + 1).padStart(2, '0')}
                  </span>
                  <div>
                    <span>{status}</span>
                    <h3>{localizeContent(lesson, 'title', language)}</h3>
                    <small>
                      <Icon name="clock" size={13} />
                      {lesson.duration}
                    </small>
                  </div>
                  {(done || current) && (
                    <Link
                      to={`/course-player/${id}?lesson=${lesson.id}`}
                      aria-label={`${text.openLesson}: ${localizeContent(lesson, 'title', language)}`}
                    >
                      <Icon name="arrow" size={17} className="directional-icon" />
                    </Link>
                  )}
                </li>
              );
            })}
          </ol>
        </section>

        <aside className="progress-sidebar">
          <section className="progress-panel" aria-labelledby="achievements-title">
            <header className="progress-section-heading">
              <span>{text.achievements}</span>
              <h2 id="achievements-title">{text.achievementsTitle}</h2>
            </header>
            <div className="progress-achievements">
              {milestones.map((milestone) => (
                <article key={milestone.title} className={milestone.earned ? 'is-earned' : ''}>
                  <span>
                    <Icon name={milestone.icon} />
                  </span>
                  <div>
                    <h3>{milestone.title}</h3>
                    <p>{milestone.description}</p>
                    <small>{milestone.earned ? text.earned : text.locked}</small>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section
            className={`progress-panel progress-certificate ${certificateReady ? 'is-ready' : ''}`}
            aria-labelledby="certificate-title"
          >
            <span className="progress-certificate-icon">
              <Icon name="award" size={26} />
            </span>
            <div>
              <span>{text.certificate}</span>
              <h2 id="certificate-title">
                {certificateReady
                  ? text.ready
                  : isComplete
                    ? language === 'ar'
                      ? 'اجتز التقييم لإصدار الشهادة'
                      : 'Pass the assessment to earn your certificate'
                    : text.notReady.replace('{count}', remainingCount)}
              </h2>
              <p>
                {certificateReady
                  ? text.readyText
                  : language === 'ar'
                    ? 'أكمل جميع الدروس واجتز تقييم الدورة.'
                    : 'Complete every lesson and pass the course assessment.'}
              </p>
            </div>
            {certificateReady && (
              <Link className="button button-primary" to={`/certificate/${id}`}>
                {text.viewCertificate}
                <Icon name="arrow" size={16} className="directional-icon" />
              </Link>
            )}
          </section>

          <section className="progress-panel progress-next-step" aria-labelledby="next-step-title">
            <span>
              <Icon name={isComplete ? 'award' : 'code'} />
            </span>
            <div>
              <small>{text.next}</small>
              <h2 id="next-step-title">{isComplete ? text.doneTitle : text.nextTitle}</h2>
              <p>
                {isComplete
                  ? text.doneText
                  : text.nextText.replace(
                      '{lesson}',
                      nextLesson
                        ? localizeContent(nextLesson, 'title', language)
                        : language === 'ar'
                          ? 'الدروس عند إتاحتها'
                          : 'lessons when they unlock',
                    )}
              </p>
            </div>
            {isComplete && (
              <Link to={`/course-assessment/${id}`}>
                {text.assessment}
                <Icon name="arrow" size={15} className="directional-icon" />
              </Link>
            )}
          </section>
        </aside>
      </div>
    </main>
  );
}
