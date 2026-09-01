import { Link } from 'react-router-dom';
import Icon from '../../../shared/ui/Icon';

export function OnboardingHeader({ step, text }) {
  const displayedStep = Math.min(Math.max(step, 1), 3);
  return (
    <header className="onboarding-header">
      <span>
        <Icon name="code" />
      </span>
      <div>
        <small>{text.eyebrow}</small>
        <h1>{step === 0 ? text.welcome : text.title}</h1>
        <p>{step === 0 ? text.intro : text.step.replace('{current}', Math.min(step, 3))}</p>
      </div>
      <ol aria-label={text.step.replace('{current}', displayedStep)}>
        {[1, 2, 3].map((item) => (
          <li key={item} className={step >= item ? 'active' : ''}>
            {item}
          </li>
        ))}
      </ol>
    </header>
  );
}

export function OnboardingResult({ result, language, text, onEdit }) {
  const course = result.recommendedCourse;
  const recommendedLevel = text[result.recommendedLevel?.toLowerCase()] || result.recommendedLevel;
  const scoreValue = `${result.placementScore}/4`;

  return (
    <section className="onboarding-result">
      <span className="onboarding-result-medal">
        <Icon name="award" size={34} />
      </span>
      <small className="onboarding-result-saved">
        <Icon name="check" size={14} />
        {text.saved}
      </small>
      <h2>{text.result}</h2>
      <div className="onboarding-result-stats">
        <div className="onboarding-result-stat">
          <span aria-hidden="true">
            <Icon name="chart" size={18} />
          </span>
          <strong>{scoreValue}</strong>
          <small>{text.score}</small>
        </div>
        <div className="onboarding-result-stat">
          <span aria-hidden="true">
            <Icon name="award" size={18} />
          </span>
          <strong>{recommendedLevel}</strong>
          <small>{text.level}</small>
        </div>
      </div>
      {course ? (
        <article className="onboarding-result-course">
          <span className="onboarding-result-course-icon" aria-hidden="true">
            <Icon name="book" size={24} />
          </span>
          <div>
            <small>{text.program}</small>
            <h3>{language === 'ar' ? course.title : course.title_en}</h3>
            <p>{language === 'ar' ? course.summary : course.summary_en}</p>
          </div>
          <Link className="button button-primary" to={`/courses/${course.id}`}>
            {text.browse}
            <Icon name="arrow" size={16} className="directional-icon" />
          </Link>
        </article>
      ) : (
        <p>{text.noCourse}</p>
      )}
      <div className="onboarding-result-next">
        <span aria-hidden="true">
          <Icon name="check" size={16} />
        </span>
        <div>
          <strong>{text.nextFocus}</strong>
          <small>{text.nextFocusHint}</small>
        </div>
      </div>
      <div className="onboarding-result-actions">
        <Link className="button button-secondary" to="/dashboard">
          <Icon name="dashboard" size={16} />
          {text.dashboard}
        </Link>
        <button type="button" className="button button-quiet" onClick={onEdit}>
          <Icon name="edit" size={16} />
          {text.edit}
        </button>
      </div>
    </section>
  );
}
