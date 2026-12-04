import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { lmsApi } from '../shared/api/lmsApi';
import { useLanguage } from '../i18n/LanguageContext';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import StudentPageHeader from '../shared/ui/StudentPageHeader';
import Icon from '../shared/ui/Icon';
import '../styles/credentials.css';
import '../styles/student-utility.css';
import { isDemoMode } from '../shared/api/repository';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import { getSafeHttpUrl } from '../shared/lib/safeUrl';
import { formatLocalizedDate, formatLocalizedNumber } from '../shared/lib/formatLocale';

const copy = {
  en: {
    eyebrow: 'Verified achievements',
    title: 'My certificates',
    description: 'Keep every course credential in one secure, verifiable portfolio.',
    earned: 'Certificates earned',
    issued: 'Issued',
    instructor: 'Instructor',
    open: 'Open certificate',
    verify: 'Public verification',
    empty: 'No certificates yet',
    emptyText: 'Complete every lesson and pass the assessment to earn your first certificate.',
    courses: 'Continue learning',
  },
  ar: {
    eyebrow: 'إنجازات موثقة',
    title: 'شهاداتي',
    description: 'احتفظ بجميع شهادات دوراتك في ملف موثوق وقابل للتحقق.',
    earned: 'شهادات مكتسبة',
    issued: 'تاريخ الإصدار',
    instructor: 'المدرب',
    open: 'عرض الشهادة',
    verify: 'التحقق العام',
    empty: 'لا توجد شهادات بعد',
    emptyText: 'أكمل جميع الدروس واجتز التقييم لتحصل على شهادتك الأولى.',
    courses: 'واصل التعلم',
  },
};

export default function Credentials() {
  const { language } = useLanguage();
  const text = copy[language] || copy.en;
  const loadCertificates = useCallback(
    () => (isDemoMode ? Promise.resolve([]) : lmsApi.certificates()),
    [],
  );
  const { status, data: items, error, reload } = useAsyncResource(loadCertificates, []);
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;

  return (
    <main className="container page credentials-page">
      <StudentPageHeader
        icon="award"
        eyebrow={text.eyebrow}
        title={text.title}
        description={text.description}
        stat={{ value: formatLocalizedNumber(items.length, language), label: text.earned }}
      />
      {items.length ? (
        <section className="credentials-grid" aria-label={text.title}>
          {items.map((certificate) => (
            <article key={certificate.id} className="credential-card">
              <div className="credential-card-mark">
                <Icon name="award" size={28} />
                <span>A</span>
              </div>
              <div className="credential-card-body">
                <small>{text.eyebrow}</small>
                <h2>{language === 'ar' ? certificate.course : certificate.courseEn}</h2>
                <dl>
                  <div>
                    <dt>{text.issued}</dt>
                    <dd>
                      {formatLocalizedDate(certificate.issuedAt, language, { dateStyle: 'long' })}
                    </dd>
                  </div>
                  <div>
                    <dt>{text.instructor}</dt>
                    <dd>{language === 'ar' ? certificate.instructor : certificate.instructorEn}</dd>
                  </div>
                </dl>
                <code>{certificate.id}</code>
              </div>
              <footer>
                <Link to={`/certificate/${certificate.courseId}`}>
                  {text.open}
                  <Icon name="arrow" size={15} className="directional-icon" />
                </Link>
                {getSafeHttpUrl(certificate.verificationUrl) && (
                  <a href={getSafeHttpUrl(certificate.verificationUrl)}>
                    {text.verify}
                    <Icon name="check" size={14} />
                  </a>
                )}
              </footer>
            </article>
          ))}
        </section>
      ) : (
        <section className="student-empty">
          <span>
            <Icon name="award" size={30} />
          </span>
          <h2>{text.empty}</h2>
          <p>{text.emptyText}</p>
          <Link className="button button-primary" to="/my-courses">
            {text.courses}
          </Link>
        </section>
      )}
    </main>
  );
}
