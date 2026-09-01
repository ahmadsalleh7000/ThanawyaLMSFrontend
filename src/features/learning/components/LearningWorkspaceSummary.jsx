import { Link } from 'react-router-dom';
import Icon from '../../../shared/ui/Icon';

export default function LearningWorkspaceSummary({
  remainingMinutes,
  savedLessons,
  courseTitle,
  lessonTitle,
  t,
}) {
  const supportSubject = encodeURIComponent(`${courseTitle} — ${lessonTitle}`);
  return (
    <section className="learning-workspace-summary" aria-label={t('learningWorkspaceSummary')}>
      <span>
        <Icon name="clock" size={17} />
        <strong>
          {remainingMinutes} {t('minutesShort')}
        </strong>
        <small>{t('estimatedRemaining')}</small>
      </span>
      <span>
        <Icon name="bookmark" size={17} />
        <strong>{savedLessons}</strong>
        <small>{t('savedLessons')}</small>
      </span>
      <span>
        <Icon name="code" size={17} />
        <strong>Alt + ← / →</strong>
        <small>{t('keyboardNavigation')}</small>
      </span>
      <Link to={`/support?new=1&category=course&subject=${supportSubject}`}>
        <Icon name="users" size={17} />
        <strong>{t('reportLessonIssue')}</strong>
        <small>{t('supportKeepsContext')}</small>
      </Link>
    </section>
  );
}
