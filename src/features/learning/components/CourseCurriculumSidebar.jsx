import { localizeContent } from '../../../shared/lib/localizeContent';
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
            {completedIds.length}/{course.lessons.length}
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
        {course.lessons.map((lesson, index) => {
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
                  {completed ? <Icon name="check" size={14} /> : String(index + 1).padStart(2, '0')}
                </span>
                <span>
                  <strong dir="auto">{localizeContent(lesson, 'title', language)}</strong>
                  <small>{lesson.duration}</small>
                </span>
                {active && <i>{t('currentLessonLabel')}</i>}
              </button>
            </li>
          );
        })}
      </ol>
    </aside>
  );
}
