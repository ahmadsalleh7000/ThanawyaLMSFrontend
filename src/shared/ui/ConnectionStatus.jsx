import { useLanguage } from '../../i18n/LanguageContext';
import { useNetworkPreferences } from '../../features/settings/model/NetworkPreferencesContext';
import Icon from './Icon';

export default function ConnectionStatus() {
  const { language } = useLanguage();
  const { online, lowBandwidth, setLowBandwidth } = useNetworkPreferences();
  const ar = language === 'ar';
  if (online && !lowBandwidth) return null;
  return (
    <aside
      className={`connection-status ${online ? 'is-saving-data' : 'is-offline'}`}
      role="status"
      aria-live="polite"
    >
      <span>
        <Icon name={online ? 'clock' : 'warning'} size={16} />
        {online
          ? ar
            ? 'وضع توفير البيانات مفعّل'
            : 'Data saver is on'
          : ar
            ? 'أنت غير متصل — سنحفظ ملاحظاتك على هذا الجهاز.'
            : 'You are offline — notes will be saved on this device.'}
      </span>
      {online && (
        <button type="button" onClick={() => setLowBandwidth(false)}>
          {ar ? 'إيقاف' : 'Turn off'}
        </button>
      )}
      {!online && lowBandwidth && (
        <button type="button" onClick={() => setLowBandwidth(false)}>
          {ar ? 'السماح بالفيديو لاحقاً' : 'Allow video later'}
        </button>
      )}
    </aside>
  );
}
