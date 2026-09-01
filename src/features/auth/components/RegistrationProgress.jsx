import Icon from '../../../shared/ui/Icon';

const stepIcons = ['users', 'lock', 'wallet', 'receipt', 'check'];

export default function RegistrationProgress({ currentStep, labels, variant = 'full' }) {
  const showCompact = variant !== 'list';
  const showList = variant !== 'compact';

  return (
    <nav className="registration-progress-wrap" aria-label={labels.progressLabel}>
      {showCompact && (
        <div className="registration-progress-compact" aria-live="polite">
          {labels.steps.map((label, index) => {
            const number = index + 1;
            const complete = number < currentStep;
            return (
              <span
                key={label}
                className={number === currentStep ? 'is-current' : complete ? 'is-complete' : ''}
                aria-current={number === currentStep ? 'step' : undefined}
              >
                <i aria-hidden="true">
                  {complete ? <Icon name="check" size={18} /> : number}
                </i>
                <small>{label}</small>
              </span>
            );
          })}
        </div>
      )}
      {showList && (
        <ol className="registration-progress">
          {labels.steps.map((label, index) => {
            const number = index + 1;
            const complete = number < currentStep;
            return (
              <li
                key={label}
                className={number === currentStep ? 'is-current' : complete ? 'is-complete' : ''}
                aria-current={number === currentStep ? 'step' : undefined}
              >
                <span className="registration-step-icon" aria-hidden="true">
                  <Icon name={complete ? 'check' : stepIcons[index]} size={18} />
                </span>
                <span>
                  <small>{labels.stepLabel.replace('{number}', number)}</small>
                  <strong>{label}</strong>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </nav>
  );
}
