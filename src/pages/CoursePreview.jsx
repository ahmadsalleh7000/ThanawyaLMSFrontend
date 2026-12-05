import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import CourseEnrollmentAction from '../features/catalog/components/CourseEnrollmentAction';
import PreviewMedia from '../features/catalog/components/PreviewMedia';
import { lmsApi } from '../shared/api/lmsApi';
import { isDemoMode } from '../shared/api/repository';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { LoadingState, ErrorState } from '../shared/ui/StatusState';
import { useCatalog } from '../features/catalog';
import { useAuth } from '../features/auth';
import { useLearning } from '../features/learning';
import GradeLottie from '../features/home/components/GradeLottie';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import { trackUiEvent } from '../shared/lib/analytics';
import Icon from '../shared/ui/Icon';
import { previewCopy } from '../features/catalog/i18n/previewCopy';
import { getCoursePreviewLesson } from '../features/catalog/model/courseAvailability';
import '../styles/course-preview.css';
import { intlLocale } from '../shared/lib/formatLocale';

export default function CoursePreview() {
  const { id } = useParams();
  const { t: translate, language } = useLanguage();
  const t = (key) => previewCopy[language]?.[key] ?? translate(key);
  const { getCourseById } = useCatalog();
  const { user } = useAuth();
  const { enrolledIds, enrollCourse } = useLearning();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const loader = useCallback(
    () => (isDemoMode ? Promise.resolve(getCourseById(id)) : lmsApi.course(id)),
    [id, getCourseById],
  );
  const {
    data: detail,
    status: detailStatus,
    error: detailError,
    reload: reloadDetail,
  } = useAsyncResource(loader);
  const course = detail || getCourseById(id);

  useEffect(() => {
    if (course) trackUiEvent('course_preview_viewed', { courseId: course.id });
  }, [course]);

  if (detailStatus === 'loading') return <LoadingState />;
  if (detailStatus === 'error') return <ErrorState message={detailError} onRetry={reloadDetail} />;
  if (!course) {
    return (
      <section className="container page course-preview-missing" role="status">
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

  const preview = getCoursePreviewLesson(course);
  const title = localizeContent(course, 'title', language);
  const instructor = localizeContent(course, 'instructor', language);
  const enrolled = Boolean(user) && enrolledIds.includes(course.id);

  if (!preview) {
    return (
      <section className="container page course-preview-unavailable" role="status">
        <span aria-hidden="true">
          <Icon name="play" size={30} />
        </span>
        <h1>{t('previewUnavailable')}</h1>
        <p>{t('previewUnavailableDescription')}</p>
        <div>
          <Link to={`/courses/${course.id}`} className="button button-primary">
            {t('viewCourse')}
          </Link>
          <Link to="/courses" className="button button-secondary">
            {t('allCourses')}
          </Link>
        </div>
      </section>
    );
  }

  const previewTitle = localizeContent(preview, 'title', language);
  const transcript = localizeContent(preview, 'transcript', language);
  const transcriptItems = Array.isArray(transcript) ? transcript : [];

  const handleEnroll = async () => {
    setBusy(true);
    setError('');
    try {
      await enrollCourse(course.id);
    } catch (enrollmentError) {
      setError(enrollmentError.message || t('enrollmentFailed'));
    } finally {
      setBusy(false);
    }
  };

  const actionProps = { course, enrolled, user, busy, onEnroll: handleEnroll, t };

  return (
    <article className="course-preview-page">
      <header className="course-preview-hero">
        <div className="course-preview-hero-lottie" aria-hidden="true">
          <GradeLottie tone={course.trackType === 'curriculum-support' ? 'blue' : 'violet'} />
        </div>
        <div className="container course-preview-hero-inner">
          <nav className="course-preview-breadcrumb" aria-label={t('breadcrumb')}>
            <Link to="/courses">{t('allCourses')}</Link>
            <Icon name="arrow" size={13} className="directional-icon" />
            <Link to={`/courses/${course.id}`} dir="auto">
              {title}
            </Link>
            <Icon name="arrow" size={13} className="directional-icon" />
            <span aria-current="page">{t('freePreview')}</span>
          </nav>
          <div className="course-preview-heading">
            <span className="course-preview-kicker">
              <Icon name="play" size={14} /> {t('freeCoursePreview')}
            </span>
            <h1 dir="auto">{previewTitle}</h1>
            <p>{t('previewTrustMessage')}</p>
            <div>
              <span>
                <Icon name="clock" size={15} /> {preview.duration}
              </span>
              <span dir="auto">
                <Icon name="users" size={15} /> {instructor}
              </span>
              <span>
                <Icon name="book" size={15} />{' '}
                {course.lessons.length.toLocaleString(intlLocale(language))} {t('lessons')}
              </span>
            </div>
          </div>
        </div>
      </header>

      <div className="container course-preview-layout">
        <main className="course-preview-main">
          <section className="course-preview-player" aria-labelledby="preview-player-title">
            <header>
              <div>
                <span>{t('sampleLesson')}</span>
                <h2 id="preview-player-title" dir="auto">
                  {previewTitle}
                </h2>
              </div>
              <small>
                <Icon name="clock" size={14} /> {preview.duration}
              </small>
            </header>
            <PreviewMedia lesson={preview} title={previewTitle} t={t} />
          </section>

          <details className="course-preview-transcript">
            <summary>
              <span>
                <Icon name="book" size={17} /> {t('previewTranscript')}
              </span>
              <small>{t('previewTranscriptDescription')}</small>
            </summary>
            {transcriptItems.length ? (
              <ol>
                {transcriptItems.map((item) => (
                  <li key={item} dir="auto">
                    {item}
                  </li>
                ))}
              </ol>
            ) : (
              <p>{t('transcriptUnavailable')}</p>
            )}
          </details>

          <section className="course-preview-curriculum" aria-labelledby="preview-curriculum-title">
            <header>
              <div>
                <span>{t('insideTheCourse')}</span>
                <h2 id="preview-curriculum-title">{t('courseCurriculum')}</h2>
              </div>
              <small>{t('oneFreePreview')}</small>
            </header>
            <ol>
              {course.lessons.map((lesson, index) => {
                const unlocked = lesson.id === preview.id;
                return (
                  <li className={unlocked ? 'is-preview' : 'is-locked'} key={lesson.id}>
                    <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    <div>
                      <strong dir="auto">{localizeContent(lesson, 'title', language)}</strong>
                      <small>
                        {unlocked ? t('availableToPreview') : t('availableAfterEnrollment')}
                      </small>
                    </div>
                    <span aria-label={unlocked ? t('unlockedLesson') : t('lockedLesson')}>
                      <Icon name={unlocked ? 'play' : 'bookmark'} size={16} />
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        </main>

        <aside className="course-preview-decision" aria-label={t('previewEnrollmentSummary')}>
          <div className="course-preview-course-name">
            <span>{t('thisPreviewBelongsTo')}</span>
            <strong dir="auto">{title}</strong>
          </div>
          <dl className="course-preview-value">
            <div>
              <dt>
                <Icon name="star" size={15} /> {t('rating')}
              </dt>
              <dd>{course.rating}/5</dd>
            </div>
            <div>
              <dt>
                <Icon name="clock" size={15} /> {t('fullCourseDuration')}
              </dt>
              <dd>{course.duration}</dd>
            </div>
            <div>
              <dt>
                <Icon name="chart" size={15} /> {t('practiceActivities')}
              </dt>
              <dd>{course.practiceCount ?? '—'}</dd>
            </div>
          </dl>
          <CourseEnrollmentAction {...actionProps} />
          <Link
            to={`/courses/${course.id}`}
            className="button button-secondary course-preview-details-link"
          >
            {t('viewCourseDetails')} <Icon name="arrow" size={16} className="directional-icon" />
          </Link>
          {error && (
            <p className="field-error" role="alert">
              {error}
            </p>
          )}
          <p className="course-preview-secure-note">
            <Icon name="check" size={15} /> {translate('subscriptionPlanSectionHint')}
          </p>
        </aside>
      </div>

      <div className="course-preview-mobile-action">
        <CourseEnrollmentAction {...actionProps} />
      </div>
    </article>
  );
}
