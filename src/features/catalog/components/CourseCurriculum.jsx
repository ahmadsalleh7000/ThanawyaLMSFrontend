import { localizeContent } from '../../../shared/lib/localizeContent';
import { lessonGroups } from '../../learning/model/lessonGroups';
import Icon from '../../../shared/ui/Icon';
import { formatDuration, intlLocale } from '../../../shared/lib/formatLocale';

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
          {course.lessons.length.toLocaleString(intlLocale(language))} {t('lessons')}
        </small>
      </header>
      <ol className="course-curriculum-list">
        {lessonGroups(course.lessons).map((group) => (
          <li key={group.id} className="course-curriculum-unit">
            {group.id !== 'ungrouped' && (
              <h3 dir="auto">
                {language === 'ar' ? group.title || group.titleEn : group.titleEn || group.title}
              </h3>
            )}
            <ol className="course-curriculum-unit-lessons">
              {group.lessons.map((lesson) => (
                <li key={lesson.id}>
                  <span className="course-lesson-number" aria-hidden="true">
                    {String(lesson.number).padStart(2, '0')}
                  </span>
                  <span className="course-lesson-copy">
                    <strong dir="auto">{localizeContent(lesson, 'title', language)}</strong>
                    <small>
                      {lesson.locked
                        ? language === 'ar'
                          ? 'مغلق — راجع موعد الإتاحة أو المتطلبات'
                          : 'Locked — check availability or prerequisites'
                        : lesson.preview
                          ? t('freePreviewAvailable')
                          : t('courseLesson')}
                    </small>
                  </span>
                  <span className="course-lesson-duration">
                    <Icon name={lesson.preview ? 'play' : 'clock'} size={14} />
                    {formatDuration(lesson.duration, language)}
                  </span>
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </section>
  );
}
