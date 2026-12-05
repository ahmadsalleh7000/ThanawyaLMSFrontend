import { localizeContent } from '../../../shared/lib/localizeContent';
import { formatDuration } from '../../../shared/lib/formatLocale';
import { lessonGroups } from '../model/lessonGroups';
import Icon from '../../../shared/ui/Icon';

export default function CourseCurriculumSidebar({
  sidebarRef,
  open,
  mobile,
  course,
  currentLessonId,
  completedIds,
  progress,
  language,
  t,
  onSelect,
  onToggle,
}) {
  return (
    <aside
      ref={sidebarRef}
      id="learning-curriculum"
      className="learning-curriculum"
      aria-label={t('courseCurriculum')}
      role={mobile && open ? 'dialog' : undefined}
      aria-modal={mobile && open ? 'true' : undefined}
      hidden={!open}
    >
      <header>
        <div>
          <span>{t('courseCurriculum')}</span>
          <strong>
            {course.lessons.filter((lesson) => completedIds.includes(lesson.id)).length}/
            {course.lessons.length}
          </strong>
        </div>
        <button
          type="button"
          className="learning-curriculum-close"
          aria-label={t('hideCurriculum')}
          onClick={onToggle}
        >
          <Icon name="x" size={16} />
        </button>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </header>
      <ol>
        {lessonGroups(course.lessons).map((group) => {
          const list = (
            <ol>
              {group.lessons.map((lesson) => {
                const completed = completedIds.includes(lesson.id);
                const active = lesson.id === currentLessonId;
                return (
                  <li
                    key={lesson.id}
                    className={`${active ? 'is-active' : ''} ${completed ? 'is-completed' : ''}`}
                  >
                    <button
                      type="button"
                      onClick={() => onSelect(lesson.id)}
                      aria-current={active ? 'step' : undefined}
                    >
                      <span className="learning-lesson-state" aria-hidden="true">
                        {completed ? (
                          <Icon name="check" size={14} />
                        ) : (
                          String(lesson.number).padStart(2, '0')
                        )}
                      </span>
                      <span>
                        <strong dir="auto">{localizeContent(lesson, 'title', language)}</strong>
                        <small>
                          {formatDuration(lesson.duration, language)}
                          {lesson.locked ? ` · ${language === 'ar' ? 'مغلق' : 'Locked'}` : ''}
                        </small>
                      </span>
                      {active && <i>{t('currentLessonLabel')}</i>}
                    </button>
                  </li>
                );
              })}
            </ol>
          );
          return (
            <li key={group.id} className="learning-curriculum-unit">
              {group.id === 'ungrouped' ? (
                list
              ) : (
                <details open>
                  <summary dir="auto">
                    {language === 'ar'
                      ? group.title || group.titleEn
                      : group.titleEn || group.title}{' '}
                    <small>
                      {group.lessons.filter((lesson) => completedIds.includes(lesson.id)).length}/
                      {group.lessons.length}
                    </small>
                  </summary>
                  {list}
                </details>
              )}
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
