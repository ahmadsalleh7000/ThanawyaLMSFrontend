import { localizeContent } from '../../../shared/lib/localizeContent';
import Icon from '../../../shared/ui/Icon';

export default function CourseCurriculum({ course, language, t }) {
  const unit = localizeContent(course, 'unit', language) || t('courseCurriculum');

  return (
    <section className="course-profile-section" aria-labelledby="course-curriculum-title">
      <header>
        <span className="course-profile-section-icon" aria-hidden="true">
          <Icon name="book" size={18} />
        </span>
        <div>
          <span>{t('courseCurriculum')}</span>
          <h2 id="course-curriculum-title">{unit}</h2>
        </div>
        <small>
          {course.lessons.length.toLocaleString(language)} {t('lessons')}
        </small>
      </header>
      <ol className="course-curriculum-list">
        {course.lessons.map((lesson, index) => (
          <li key={lesson.id}>
            <span className="course-lesson-number" aria-hidden="true">
              {String(index + 1).padStart(2, '0')}
            </span>
            <span className="course-lesson-copy">
              <strong dir="auto">{localizeContent(lesson, 'title', language)}</strong>
              <small>{lesson.preview ? t('freePreviewAvailable') : t('courseLesson')}</small>
            </span>
            <span className="course-lesson-duration">
              <Icon name={lesson.preview ? 'play' : 'clock'} size={14} />
              {lesson.duration}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
