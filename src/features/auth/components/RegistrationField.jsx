import { cloneElement, isValidElement, useId } from 'react';

export default function RegistrationField({ label, error, hint, children, controlId }) {
  const generatedId = useId();
  const labelId = `${generatedId}-label`;
  const descriptionId = error || hint ? `${generatedId}-description` : undefined;
  const isDirectControl =
    isValidElement(children) && ['input', 'select', 'textarea'].includes(children.type);
  const control = isValidElement(children)
    ? cloneElement(
        children,
        isDirectControl
          ? {
              id: children.props.id || controlId || generatedId,
              'aria-describedby': children.props['aria-describedby'] || descriptionId,
            }
          : controlId
            ? {}
            : {
                role: children.props.role || 'group',
                'aria-labelledby': children.props['aria-labelledby'] || labelId,
                'aria-describedby': children.props['aria-describedby'] || descriptionId,
              },
      )
    : children;

  return (
    <div className={error ? 'registration-field has-error' : 'registration-field'}>
      <label
        id={labelId}
        htmlFor={
          controlId || (isDirectControl ? children.props.id || controlId || generatedId : undefined)
        }
      >
        {label}
      </label>
      {control}
      {error ? (
        <small id={descriptionId} className="field-error" role="alert">
          {error}
        </small>
      ) : hint ? (
        <small id={descriptionId} className="registration-field-hint">
          {hint}
        </small>
      ) : null}
    </div>
  );
}
