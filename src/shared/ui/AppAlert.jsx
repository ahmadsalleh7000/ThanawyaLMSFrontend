import { AlertCircle, CheckCircle2, CircleAlert, Info, X } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import '../../styles/alerts.css';

const icons = { success: CheckCircle2, error: AlertCircle, warning: CircleAlert, info: Info };

export default function AppAlert({ type = 'info', title, children, onDismiss }) {
  const { t } = useLanguage();
  const AlertIcon = icons[type] || Info;
  return (
    <div className={`app-alert is-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <AlertIcon size={19} aria-hidden="true" />
      <div>{title && <strong>{title}</strong>}<p>{children}</p></div>
      {onDismiss && <button type="button" onClick={onDismiss} aria-label={t('dismissAlert')}><X size={16} /></button>}
    </div>
  );
}
