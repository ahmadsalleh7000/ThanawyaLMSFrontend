import { Link } from 'react-router-dom';
import Icon from '../../../shared/ui/Icon';
import { canEnrollInCourse, getCourseAvailability } from '../model/courseAvailability';

export default function CourseEnrollmentAction({ course, enrolled, user, busy, onEnroll, t }) {
  if (enrolled) {
    return (
      <Link to={`/course-player/${course.id}`} className="button button-primary course-profile-cta">
        {t('resumeCourse')} <Icon name="arrow" size={17} className="directional-icon" />
      </Link>
    );
  }

  const availability = getCourseAvailability(course);
  if (!canEnrollInCourse(course)) {
    return (
      <button className="button course-profile-cta" type="button" disabled>
        {t(`courseAvailability${availability.charAt(0).toUpperCase()}${availability.slice(1)}`)}
      </button>
    );
  }

  if (!user) {
    return (
      <>
        <Link
          to="/login"
          state={{ from: `/courses/${course.id}` }}
          className="button button-primary course-profile-cta"
        >
          {t('signInToEnroll')} <Icon name="arrow" size={17} className="directional-icon" />
        </Link>
        {course.isFree && <p className="form-hint">{t('freeEnrollmentAccountHint')}</p>}
      </>
    );
  }

  if (user.role === 'parent' && course.isFree) {
    return (
      <button className="button course-profile-cta" type="button" disabled>
        {t('freeCourseStudentOnly')}
      </button>
    );
  }

  if (course.isFree) {
    return (
      <button
        type="button"
        className="button button-primary course-profile-cta"
        disabled={busy}
        onClick={onEnroll}
      >
        {busy ? t('processing') : t('enrollFree')}
        {!busy && <Icon name="arrow" size={17} className="directional-icon" />}
      </button>
    );
  }

  return (
    <Link to="/subscriptions" className="button button-primary course-profile-cta">
      {t('subscriptions')}
      <Icon name="arrow" size={17} className="directional-icon" />
    </Link>
  );
}
