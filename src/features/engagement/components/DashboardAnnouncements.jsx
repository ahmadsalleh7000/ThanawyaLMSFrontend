import { useCallback, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../../i18n/LanguageContext';
import { lmsApi } from '../../../shared/api/lmsApi';
import useAsyncResource from '../../../shared/hooks/useAsyncResource';
import Icon from '../../../shared/ui/Icon';

const copy = {
  en: { label: 'Academy announcement', open: 'Open', dismiss: 'Mark as read' },
  ar: { label: 'إعلان الأكاديمية', open: 'فتح', dismiss: 'تحديد كمقروء' },
};

export default function DashboardAnnouncements() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const loader = useCallback(() => lmsApi.announcements(), []);
  const { data, status } = useAsyncResource(loader, []);
  const [dismissed, setDismissed] = useState([]);
  const items = (data || [])
    .filter((item) => !dismissed.includes(item.id))
    .sort((left, right) => Number(right.isBanner) - Number(left.isBanner));

  const dismiss = async (id) => {
    setDismissed((current) => [...current, id]);
    try {
      await lmsApi.markNotificationRead(id);
    } catch {
      setDismissed((current) => current.filter((item) => item !== id));
    }
  };

  if (status === 'error' || (status === 'ready' && !items.length)) return null;
  if (status === 'loading' && !items.length) {
    return <div className="dashboard-announcement-loading" aria-hidden="true" />;
  }

  return (
    <section className="dashboard-announcements" aria-label={text.label} aria-live="polite">
      {items.map((item) => (
        <article key={item.id} className={item.isBanner ? 'is-banner' : ''}>
          <span className="dashboard-announcement-icon" aria-hidden="true">
            <Icon name="bell" size={18} />
          </span>
          <div>
            <small>{text.label}</small>
            <h2>{language === 'ar' ? item.titleAr : item.title}</h2>
            <p>{language === 'ar' ? item.messageAr : item.message}</p>
          </div>
          <div className="dashboard-announcement-actions">
            {item.actionUrl && (
              <Link className="button button-secondary" to={item.actionUrl}>
                {text.open}
                <Icon name="arrow" size={14} className="directional-icon" />
              </Link>
            )}
            <button type="button" onClick={() => dismiss(item.id)} aria-label={text.dismiss}>
              <Icon name="x" size={16} />
            </button>
          </div>
        </article>
      ))}
    </section>
  );
}
