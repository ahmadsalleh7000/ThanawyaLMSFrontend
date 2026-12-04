import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import StudentPageHeader from '../shared/ui/StudentPageHeader';
import Icon from '../shared/ui/Icon';
import '../styles/student-utility.css';
import {
  savedResources,
  openSavedResource,
  removeSavedResource,
} from '../features/learning/model/offlineResources';

export default function SavedReading() {
  const { language } = useLanguage();
  const ar = language === 'ar';
  const [items, setItems] = useState([]),
    [error, setError] = useState(''),
    [reader, setReader] = useState('');
  const load = useCallback(
    () =>
      savedResources()
        .then(setItems)
        .catch(() => setError(ar ? 'تعذر فتح التخزين المحلي.' : 'Local storage is unavailable.')),
    [ar],
  );
  useEffect(() => {
    load();
  }, [load]);
  useEffect(
    () => () => {
      if (reader) globalThis.URL.revokeObjectURL(reader);
    },
    [reader],
  );
  return (
    <main className="container page student-utility-page saved-page">
      <StudentPageHeader
        icon="book"
        eyebrow={ar ? 'مكتبتي' : 'My library'}
        title={ar ? 'مواد القراءة المحفوظة' : 'Saved reading'}
        description={
          ar
            ? 'ملفات PDF العامة المسموح بتنزيلها فقط. متاحة على هذا الجهاز حتى تحذفها أو يمسح المتصفح التخزين. لا تُحفظ الفيديوهات أو المواد الخاصة هنا.'
            : 'Only public PDF resources permitted for download are saved here. Available on this device until removed or browser storage is cleared. Private content and videos are excluded.'
        }
        action={
          <Link className="button button-secondary" to="/my-courses">
            {ar ? 'دوراتي' : 'My courses'}
          </Link>
        }
      />
      {error && (
        <p className="field-error" role="alert">
          {error}
        </p>
      )}
      {!items.length && (
        <section className="student-empty" role="status">
          <span>
            <Icon name="book" size={30} />
          </span>
          <p>
            {ar
              ? 'احفظ مادة قراءة مسموحة من موارد أحد الدروس أولاً.'
              : 'Save a permitted reading from a lesson’s resources first.'}
          </p>
        </section>
      )}
      <ul className="saved-grid">
        {items.map((item) => (
          <li className="saved-card saved-reading-card" key={item.url}>
            <span className="saved-card-file" aria-hidden="true">
              PDF
            </span>
            <strong>{item.name}</strong>{' '}
            <button
              className="button button-secondary"
              onClick={async () => {
                try {
                  setReader(await openSavedResource(item.url));
                } catch {
                  setError(
                    ar
                      ? 'الملف غير متاح على الجهاز.'
                      : 'This file is no longer available on the device.',
                  );
                }
              }}
            >
              {ar ? 'فتح' : 'Open'}
            </button>{' '}
            <button
              className="button button-quiet"
              onClick={async () => {
                await removeSavedResource(item.url);
                setReader('');
                load();
              }}
            >
              {ar ? 'حذف من الجهاز' : 'Remove from device'}
            </button>
          </li>
        ))}
      </ul>
      {reader && (
        <section className="saved-reader">
          <a className="button button-primary" href={reader} target="_blank" rel="noreferrer">
            {ar ? 'فتح أو تنزيل PDF' : 'Open or download PDF'}
          </a>
          <iframe
            title={ar ? 'القراءة المحفوظة' : 'Saved document'}
            src={reader}
            style={{ width: '100%', height: '70vh', border: 0 }}
          />
        </section>
      )}
    </main>
  );
}
