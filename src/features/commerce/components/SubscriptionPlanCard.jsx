import { Link } from 'react-router-dom';
import Icon from '../../../shared/ui/Icon';

export default function SubscriptionPlanCard({
  plan,
  language,
  description,
  features,
  recommended = false,
  recommendedLabel,
  actionLabel,
  current = false,
  currentLabel = '',
  unavailable = false,
  actionTo = '/register',
}) {
  const name = language === 'ar' ? plan.nameAr : plan.nameEn;
  const price = plan.price.toLocaleString(language === 'ar' ? 'ar-EG-u-nu-latn' : 'en-EG');
  const currency = language === 'ar' ? 'ج.م' : plan.currency;
  const statusLabel = current ? currentLabel : recommended ? recommendedLabel : '';

  return (
    <article
      className={`subscription-plan-card${recommended ? ' is-recommended' : ''}${current ? ' is-current' : ''}`}
    >
      {statusLabel && (
        <span className={`subscription-plan-status${current ? ' is-current-status' : ''}`}>
          {statusLabel}
        </span>
      )}

      <header className={`subscription-plan-header${statusLabel ? ' has-status' : ''}`}>
        <h3>{name}</h3>
        <p>{description}</p>
      </header>

      <p className="subscription-plan-price" aria-label={`${price} ${currency}`}>
        <strong>{price}</strong>
        <span>{currency}</span>
      </p>

      <ul className="subscription-plan-features">
        {features.map((feature) => (
          <li key={feature}>
            <Icon name="check" size={14} />
            <span>{feature}</span>
          </li>
        ))}
      </ul>

      {current || unavailable ? (
        <button type="button" className="subscription-plan-action" disabled>
          <span>{current ? currentLabel : actionLabel}</span>
        </button>
      ) : (
        <Link
          className={`subscription-plan-action${recommended ? ' is-primary' : ''}`}
          to={actionTo}
        >
          <span>{actionLabel}</span>
          <Icon name="arrow" className="directional-icon" size={16} />
        </Link>
      )}
    </article>
  );
}
