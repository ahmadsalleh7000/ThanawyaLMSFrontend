import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CourseCurriculum from '../features/catalog/components/CourseCurriculum';
import CourseEnrollmentAction from '../features/catalog/components/CourseEnrollmentAction';
import { getCourseAvailability } from '../features/catalog/model/courseAvailability';
import { getCourseImage } from '../features/catalog/model/courseImages';
import { useCatalog } from '../features/catalog';
import { useAuth } from '../features/auth';
import { useLearning } from '../features/learning';
import GradeLottie from '../features/home/components/GradeLottie';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import Icon from '../shared/ui/Icon';
import CourseStructuredData from '../shared/seo/CourseStructuredData';
import '../styles/course-detail.css';
import { formatDuration, intlLocale } from '../shared/lib/formatLocale';

export default function CourseDetail() {
  const { id } = useParams();
  const { t, language } = useLanguage();
  const { getCourseById } = useCatalog();
  const { user } = useAuth();
  const { enrolledIds, enrollCourse, getCourseProgress } = useLearning();
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');
  const course = getCourseById(id);

  if (!course) {
    return (
      <section className="container page course-profile-missing" role="status">
        <span aria-hidden="true">
          <Icon name="search" size={30} />
        </span>
        <h1>{t('courseNotFound')}</h1>
        <p>{t('courseNotFoundDescription')}</p>
        <Link to="/courses" className="button button-primary">
          {t('browseCourses')}
        </Link>
      </section>
    );
  }

  const progress = getCourseProgress(course.id);
  const enrolled = Boolean(user) && enrolledIds.includes(course.id);
  const title = localizeContent(course, 'title', language);
  const summary = localizeContent(course, 'summary', language);
  const description = localizeContent(course, 'description', language);
  const instructor = localizeContent(course, 'instructor', language);
  const instructorBio = localizeContent(course, 'instructorBio', language);
  const localizedOutcomes = localizeContent(course, 'outcomes', language);
  const outcomes = Array.isArray(localizedOutcomes)
    ? localizedOutcomes
    : course.lessons.slice(0, 4).map((lesson) => localizeContent(lesson, 'title', language));
  const localizedRequirements = localizeContent(course, 'requirements', language);
  const requirements = Array.isArray(localizedRequirements)
    ? localizedRequirements
    : [t('requirementComputer'), t('requirementCommitment')];
  const previewLesson = course.lessons.find((lesson) => lesson.preview);
  const availability = getCourseAvailability(course);
  const imageUrl = getCourseImage(course);

  const handleEnroll = async () => {
    setBusy(true);
    setError('');
    try {
      await enrollCourse(course.id);
      setFeedback(t('enrollmentSuccessful'));
    } catch (enrollmentError) {
      setError(enrollmentError.message || t('enrollmentFailed'));
    } finally {
      setBusy(false);
    }
  };

  const actionProps = { course, enrolled, user, busy, onEnroll: handleEnroll, t };

  return (
    <article className="course-profile-page">
      <CourseStructuredData
        course={course}
        title={title}
        description={summary || description}
        language={language}
      />
      <header className="course-profile-hero">
        <div className="course-profile-hero-lottie" aria-hidden="true">
          <GradeLottie tone={course.trackType === 'curriculum-support' ? 'blue' : 'violet'} />
        </div>
        <div className="container course-profile-hero-inner">
          <nav className="course-profile-breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/courses">{t('allCourses')}</Link>
            <Icon name="arrow" size={13} className="directional-icon" />
            <span aria-current="page" dir="auto">
              {title}
            </span>
          </nav>

          <div className="course-profile-hero-grid">
            <div className="course-profile-hero-copy">
              <div className="course-profile-labels">
                {course.scope === 'general' ? (
                  <span>{t('generalCourse')}</span>
                ) : (
                  <>
                    <span>{t(course.grade === 'grade-1' ? 'firstSecondary' : 'secondSecondary')}</span>
                    <span>{t(course.semester === 'semester-1' ? 'firstSemester' : 'secondSemester')}</span>
                  </>
                )}
                {availability !== 'open' && (
                  <span className="is-availability">
                    {t(
                      `courseAvailability${availability.charAt(0).toUpperCase()}${availability.slice(1)}`,
                    )}
                  </span>
                )}
              </div>
              <h1 dir="auto">{title}</h1>
              <p dir="auto">{summary}</p>
              <dl className="course-profile-highlights">
                <div>
                  <dt>
                    <Icon name="star" size={17} /> {t('rating')}
                  </dt>
                  <dd>{course.rating}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="users" size={17} /> {t('students')}
                  </dt>
                  <dd>{course.enrolled.toLocaleString(intlLocale(language))}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="clock" size={17} /> {t('duration')}
                  </dt>
                  <dd>{formatDuration(course.duration, language)}</dd>
                </div>
                <div>
                  <dt>
                    <Icon name="chart" size={17} /> {t('level')}
                  </dt>
                  <dd>{t(course.level === 'Beginner' ? 'beginnerLevel' : 'intermediateLevel')}</dd>
                </div>
              </dl>
            </div>

            <div className="course-profile-visual" aria-hidden="true">
              <img src={imageUrl} alt="" />
              <span>
                <Icon
                  name={course.trackType === 'curriculum-support' ? 'book' : 'code'}
                  size={58}
                />
              </span>
              <code>learn(); practice(); progress++;</code>
            </div>
          </div>
        </div>
      </header>

      <div className="container course-profile-layout">
        <main className="course-profile-content">
          <section
            className="course-profile-section course-profile-overview"
            aria-labelledby="overview-title"
          >
            <header>
              <span className="course-profile-section-icon" aria-hidden="true">
                <Icon name="code" size={18} />
              </span>
              <div>
                <span>{t('courseOverview')}</span>
                <h2 id="overview-title">{t('whatYouWillLearn')}</h2>
              </div>
            </header>
            <p dir="auto">{description}</p>
            <ul className="course-outcome-grid">
              {outcomes.map((outcome) => (
                <li key={outcome} dir="auto">
                  <Icon name="check" size={17} /> {outcome}
                </li>
              ))}
            </ul>
          </section>

          <CourseCurriculum course={course} language={language} t={t} />

          <div className="course-profile-support-grid">
            <section className="course-profile-section" aria-labelledby="requirements-title">
              <header>
                <span className="course-profile-section-icon" aria-hidden="true">
                  <Icon name="check" size={18} />
                </span>
                <div>
                  <span>{t('beforeYouStart')}</span>
                  <h2 id="requirements-title">{t('requirements')}</h2>
                </div>
              </header>
              <ul className="course-requirements">
                {requirements.map((requirement) => (
                  <li key={requirement} dir="auto">
                    {requirement}
                  </li>
                ))}
              </ul>
            </section>

            <section
              className="course-profile-section course-instructor"
              aria-labelledby="instructor-title"
            >
              <header>
                <span className="course-profile-section-icon" aria-hidden="true">
                  <Icon name="users" size={18} />
                </span>
                <div>
                  <span>{t('yourInstructor')}</span>
                  <h2 id="instructor-title">{t('instructor')}</h2>
                </div>
              </header>
              <div className="course-instructor-profile">
                <span aria-hidden="true">{instructor?.charAt(0)}</span>
                <div>
                  <strong dir="auto">{instructor}</strong>
                  <p dir="auto">{instructorBio || t('instructorFallbackBio')}</p>
                </div>
              </div>
            </section>
          </div>

          <section
            className="course-profile-section course-profile-reviews"
            aria-labelledby="reviews-title"
          >
            <header>
              <span className="course-profile-section-icon" aria-hidden="true">
                <Icon name="star" size={18} />
              </span>
              <div>
                <span>{t('studentFeedback')}</span>
                <h2 id="reviews-title">{t('reviews')}</h2>
              </div>
              <strong>{course.rating}/5</strong>
            </header>
            <p>{t('courseReviewsSummary')}</p>
            <Link to={`/course-reviews/${course.id}`} className="course-profile-text-link">
              {t('viewCourseReviews')} <Icon name="arrow" size={15} className="directional-icon" />
            </Link>
          </section>
        </main>

        <aside className="course-profile-enrollment" aria-label={t('enrollmentSummary')}>
          <CourseEnrollmentAction {...actionProps} />
          {previewLesson && !enrolled && (
            <Link
              to={`/course-preview/${course.id}`}
              className="button button-secondary course-profile-preview"
            >
              <Icon name="play" size={16} /> {t('previewLesson')}
            </Link>
          )}
          {feedback && (
            <p className="course-profile-success" role="status">
              <Icon name="check" size={15} /> {feedback}
            </p>
          )}
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          {enrolled && (
            <div className="course-profile-progress">
              <span>
                <strong>{t('yourProgress')}</strong>
                <b>{progress}%</b>
              </span>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}
          <ul className="course-profile-assurances">
            <li>
              <Icon name="check" size={15} /> {t('lifetimeAccess')}
            </li>
            <li>
              <Icon name="award" size={15} /> {t('completionCertificate')}
            </li>
            <li>
              <Icon name="check" size={15} /> {t('subscriptionPlanSectionHint')}
            </li>
          </ul>
          {user?.role === 'parent' && (
            <p className="course-profile-parent-note">
              <Icon name="users" size={16} /> {t('parentPurchaseNotice')}
            </p>
          )}
        </aside>
      </div>

      <div className="course-profile-mobile-action">
        <CourseEnrollmentAction {...actionProps} />
      </div>
    </article>
  );
}
