import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCatalog } from '../features/catalog';
import { useLearning } from '../features/learning';
import { getAssessmentResult } from '../features/assessment/model/assessmentResult';
import { isDemoMode } from '../shared/api/repository';
import { lmsApi } from '../shared/api/lmsApi';
import { getApiError } from '../shared/api/client';
import { useLanguage } from '../i18n/LanguageContext';
import { localizeContent } from '../shared/lib/localizeContent';
import { EmptyState, ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import BrandMark from '../shared/ui/BrandMark';
import { formatLocalizedDate } from '../shared/lib/formatLocale';
import '../styles/credential-art.css';
import { getSafeHttpUrl } from '../shared/lib/safeUrl';

const copy = {
  en: {
    back: 'Back to progress',
    eyebrow: 'Course credential',
    locked: 'Certificate not unlocked yet',
    lockedText: 'Complete both requirements to receive your certificate.',
    lessons: 'Complete every lesson',
    assessment: 'Pass the course assessment',
    done: 'Completed',
    remaining: 'Required',
    continue: 'Continue course',
    takeAssessment: 'Take assessment',
    certificate: 'Certificate of Completion',
    certifies: 'This certifies that',
    completed: 'has successfully completed',
    instructor: 'Instructor',
    issued: 'Issued',
    credential: 'Credential ID',
    demo: 'Demo credential · Public verification will be enabled by the server.',
    verified: 'Server-issued credential · Public verification is available.',
    print: 'Print or save PDF',
    share: 'Share',
    copy: 'Copy credential ID',
    copied: 'Credential ID copied.',
    shareReady: 'Sharing options opened.',
    shareFailed: 'Sharing is unavailable on this device.',
    verify: 'Verification',
    verifyPending: 'Server verification pending',
    verifyReady: 'Verify credential',
    academy: 'TIBYAN',
    excellence: 'For commitment, practice, and successful course completion.',
  },
  ar: {
    back: 'العودة إلى التقدم',
    eyebrow: 'اعتماد الدورة',
    locked: 'الشهادة لم تُفتح بعد',
    lockedText: 'أكمل الشرطين للحصول على شهادتك.',
    lessons: 'إكمال جميع الدروس',
    assessment: 'اجتياز تقييم الدورة',
    done: 'مكتمل',
    remaining: 'مطلوب',
    continue: 'متابعة الدورة',
    takeAssessment: 'ابدأ التقييم',
    certificate: 'شهادة إتمام',
    certifies: 'تشهد تِبيان بأن',
    completed: 'قد أتم بنجاح دورة',
    instructor: 'المدرب',
    issued: 'تاريخ الإصدار',
    credential: 'رقم الشهادة',
    demo: 'شهادة تجريبية · سيتاح التحقق العام من خلال الخادم.',
    verified: 'شهادة صادرة من الخادم · التحقق العام متاح.',
    print: 'طباعة أو حفظ PDF',
    share: 'مشاركة',
    copy: 'نسخ رقم الشهادة',
    copied: 'تم نسخ رقم الشهادة.',
    shareReady: 'تم فتح خيارات المشاركة.',
    shareFailed: 'المشاركة غير متاحة على هذا الجهاز.',
    verify: 'التحقق',
    verifyPending: 'بانتظار التحقق من الخادم',
    verifyReady: 'تحقق من الشهادة',
    academy: 'تِبيان',
    excellence: 'تقديراً للالتزام والتدريب وإتمام الدورة بنجاح.',
  },
};

export default function Certificate() {
  const { id } = useParams();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const { getCourseById } = useCatalog();
  const { getCourseProgress } = useLearning();
  const [feedback, setFeedback] = useState('');
  const [remoteCertificate, setRemoteCertificate] = useState(null);
  const [remoteStatus, setRemoteStatus] = useState(isDemoMode ? 'ready' : 'loading');
  const [remoteError, setRemoteError] = useState('');
  const course =
    getCourseById(id) ||
    (remoteCertificate
      ? {
          id,
          title: remoteCertificate.course,
          titleEn: remoteCertificate.courseEn,
          instructor: remoteCertificate.instructor,
          instructorEn: remoteCertificate.instructorEn,
        }
      : null);
  const text = copy[language] || copy.en;
  useEffect(() => {
    if (isDemoMode) return;
    let active = true;
    lmsApi
      .certificate(id)
      .then((data) => {
        if (active) {
          setRemoteCertificate(data);
          setRemoteStatus('ready');
        }
      })
      .catch((requestError) => {
        if (!active) return;
        if (requestError.response?.status === 404) setRemoteStatus('ready');
        else {
          setRemoteError(getApiError(requestError));
          setRemoteStatus('error');
        }
      });
    return () => {
      active = false;
    };
  }, [id]);
  if (remoteStatus === 'loading') return <LoadingState />;
  if (remoteStatus === 'error')
    return (
      <ErrorState
        message={remoteError}
        action={{ to: '/my-courses', label: t('backToMyCourses') }}
      />
    );
  if (!course)
    return <EmptyState message={language === 'ar' ? 'الدورة غير موجودة.' : 'Course not found.'} />;

  const progress = getCourseProgress(id);
  const assessmentResult = getAssessmentResult(id);
  const lessonsComplete = progress === 100;
  const assessmentPassed = isDemoMode
    ? Boolean(assessmentResult?.passed)
    : Boolean(remoteCertificate);
  const eligible = isDemoMode ? lessonsComplete && assessmentPassed : Boolean(remoteCertificate);
  const title = localizeContent(course, 'title', language);
  const instructor = localizeContent(course, 'instructor', language);
  const issuedDate = remoteCertificate?.issuedAt
    ? new Date(remoteCertificate.issuedAt)
    : assessmentResult?.submittedAt
      ? new Date(assessmentResult.submittedAt)
      : new Date();
  const date = formatLocalizedDate(issuedDate, language, { dateStyle: 'long' });
  const credentialId =
    remoteCertificate?.id ||
    `DEMO-${id.replace(/[^a-z0-9]/gi, '').toUpperCase()}-${assessmentResult?.percent || 0}`;

  const copyId = async () => {
    try {
      await window.navigator.clipboard.writeText(credentialId);
      setFeedback(text.copied);
    } catch {
      setFeedback(text.shareFailed);
    }
  };
  const share = async () => {
    try {
      if (!window.navigator.share) throw new Error();
      await window.navigator.share({ title: text.certificate, text: `${user.name} · ${title}` });
      setFeedback(text.shareReady);
    } catch {
      setFeedback(text.shareFailed);
    }
  };

  if (!eligible)
    return (
      <main className="certificate-page container page">
        <Link className="certificate-back no-print" to={`/student-progress/${id}`}>
          <Icon name="arrow" size={16} className="back-directional-icon" />
          {text.back}
        </Link>
        <section className="certificate-locked" aria-labelledby="certificate-locked-title">
          <span className="certificate-lock-icon">
            <Icon name="award" size={30} />
          </span>
          <span className="certificate-eyebrow">{text.eyebrow}</span>
          <h1 id="certificate-locked-title">{text.locked}</h1>
          <p>{text.lockedText}</p>
          <div className="certificate-requirements">
            <article className={lessonsComplete ? 'is-done' : ''}>
              <span>
                <Icon name={lessonsComplete ? 'check' : 'book'} />
              </span>
              <div>
                <strong>{text.lessons}</strong>
                <small>{lessonsComplete ? text.done : `${progress}%`}</small>
              </div>
            </article>
            <article className={assessmentPassed ? 'is-done' : ''}>
              <span>
                <Icon name={assessmentPassed ? 'check' : 'chart'} />
              </span>
              <div>
                <strong>{text.assessment}</strong>
                <small>
                  {assessmentPassed
                    ? `${text.done} · ${assessmentResult.percent}%`
                    : text.remaining}
                </small>
              </div>
            </article>
          </div>
          <div className="certificate-locked-actions">
            <Link className="button button-secondary" to={`/course-player/${id}`}>
              {text.continue}
            </Link>
            {lessonsComplete && (
              <Link className="button button-primary" to={`/course-assessment/${id}`}>
                {text.takeAssessment}
                <Icon name="arrow" size={16} className="directional-icon" />
              </Link>
            )}
          </div>
        </section>
      </main>
    );

  return (
    <main className="certificate-page container page">
      <div className="certificate-toolbar no-print">
        <Link className="certificate-back" to={`/student-progress/${id}`}>
          <Icon name="arrow" size={16} className="back-directional-icon" />
          {text.back}
        </Link>
        <div>
          <button className="button button-secondary" onClick={copyId}>
            <Icon name="bookmark" size={16} />
            {text.copy}
          </button>
          <button className="button button-secondary" onClick={share}>
            <Icon name="users" size={16} />
            {text.share}
          </button>
          <button className="button button-primary" onClick={() => window.print()}>
            <Icon name="award" size={16} />
            {text.print}
          </button>
        </div>
      </div>
      {feedback && (
        <p className="certificate-feedback no-print" role="status">
          {feedback}
        </p>
      )}
      <article className="certificate-document" aria-labelledby="certificate-title">
        <div className="certificate-corner certificate-corner-one" />
        <div className="certificate-corner certificate-corner-two" />
        <header>
          <BrandMark className="certificate-brand-mark" />
          <strong>{text.academy}</strong>
          <small>{text.eyebrow}</small>
        </header>
        <div className="certificate-main">
          <span className="certificate-award">
            <Icon name="award" size={34} />
          </span>
          <p>{text.certifies}</p>
          <h1 id="certificate-title">{text.certificate}</h1>
          <h2>{user.name}</h2>
          <p>{text.completed}</p>
          <h3>{title}</h3>
          <p className="certificate-excellence">{text.excellence}</p>
        </div>
        <footer>
          <div>
            <span>{text.instructor}</span>
            <strong>{instructor}</strong>
          </div>
          <div>
            <span>{text.issued}</span>
            <strong>{date}</strong>
          </div>
          <div>
            <span>{text.credential}</span>
            <strong>{credentialId}</strong>
          </div>
          <div className="certificate-verification">
            <span>
              <Icon name="code" />
            </span>
            <small>
              {text.verify}
              {remoteCertificate?.verificationUrl ? (
                <a href={getSafeHttpUrl(remoteCertificate.verificationUrl) || undefined}>
                  {text.verifyReady}
                </a>
              ) : (
                <b>{text.verifyPending}</b>
              )}
            </small>
          </div>
        </footer>
        <p className="certificate-demo-note">{isDemoMode ? text.demo : text.verified}</p>
      </article>
    </main>
  );
}
