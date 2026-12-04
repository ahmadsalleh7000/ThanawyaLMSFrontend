import { useEffect, useState } from 'react';
import { useAuth } from '../features/auth';
import { useLanguage } from '../i18n/LanguageContext';
import { getApiError } from '../shared/api/client';
import { lmsApi } from '../shared/api/lmsApi';
import Icon from '../shared/ui/Icon';
import FamilyLinkingPanel from '../features/engagement/components/FamilyLinkingPanel';
import { Link } from 'react-router-dom';
import '../styles/profile.css';
import {
  PasswordForm,
  PersonalDetailsForm,
  PrivacyPanel,
} from '../features/auth/components/ProfileForms';
import '../styles/library-art.css';

export default function Profile() {
  const { user, updateProfile, changePassword } = useAuth();
  const { t, language } = useLanguage();
  const [profile, setProfile] = useState({ name: user.name, email: user.email });
  const [password, setPassword] = useState({
    current_password: '',
    password: '',
    password_confirmation: '',
  });
  const [profileState, setProfileState] = useState({ busy: false, message: '', error: '' });
  const [passwordState, setPasswordState] = useState({ busy: false, message: '', error: '' });
  const [verificationState, setVerificationState] = useState({
    busy: false,
    message: '',
    error: '',
  });
  const [privacy, setPrivacy] = useState({
    deletion: null,
    password: '',
    busy: false,
    message: '',
    error: '',
  });
  const [subscription, setSubscription] = useState({
    loading: user.role === 'student',
    data: null,
    error: '',
  });

  useEffect(() => setProfile({ name: user.name, email: user.email }), [user.email, user.name]);
  useEffect(() => {
    let active = true;
    lmsApi
      .deletionStatus()
      .then((deletion) => active && setPrivacy((state) => ({ ...state, deletion })))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (user.role !== 'student') return undefined;
    let active = true;
    lmsApi
      .subscription()
      .then((data) => {
        if (active) setSubscription({ loading: false, data, error: '' });
      })
      .catch(
        (error) =>
          active && setSubscription({ loading: false, data: null, error: getApiError(error) }),
      );
    return () => {
      active = false;
    };
  }, [user.role]);

  const submitProfile = async (event) => {
    event.preventDefault();
    const name = profile.name.trim();
    const email = profile.email.trim();
    if (name.length < 2)
      return setProfileState({ busy: false, message: '', error: t('nameRequired') });
    if (!/^\S+@\S+\.\S+$/.test(email))
      return setProfileState({ busy: false, message: '', error: t('validEmailRequired') });
    setProfileState({ busy: true, message: '', error: '' });
    try {
      await updateProfile({ name, email });
      setProfileState({ busy: false, message: t('profileUpdated'), error: '' });
    } catch (error) {
      setProfileState({ busy: false, message: '', error: getApiError(error) });
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    if (password.password.length < 8)
      return setPasswordState({ busy: false, message: '', error: t('passwordMin') });
    if (password.password !== password.password_confirmation)
      return setPasswordState({ busy: false, message: '', error: t('passwordMismatch') });
    setPasswordState({ busy: true, message: '', error: '' });
    try {
      await changePassword(password);
      setPassword({ current_password: '', password: '', password_confirmation: '' });
      setPasswordState({
        busy: false,
        message: `${t('passwordChanged')} ${language === 'ar' ? 'تم تسجيل الخروج من الأجهزة الأخرى.' : 'Other devices have been signed out.'}`,
        error: '',
      });
    } catch (error) {
      setPasswordState({ busy: false, message: '', error: getApiError(error) });
    }
  };

  const downloadData = async () => {
    setPrivacy((state) => ({ ...state, busy: true, message: '', error: '' }));
    try {
      const blob = await lmsApi.exportAccountData();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'ahmed-lms-data.json';
      link.click();
      window.URL.revokeObjectURL(url);
      setPrivacy((state) => ({ ...state, busy: false, message: t('dataExportReady') }));
    } catch (error) {
      setPrivacy((state) => ({ ...state, busy: false, error: getApiError(error) }));
    }
  };

  const manageDeletion = async () => {
    setPrivacy((state) => ({ ...state, busy: true, message: '', error: '' }));
    try {
      const deletion = privacy.deletion?.canCancel
        ? await lmsApi.cancelAccountDeletion()
        : await lmsApi.requestAccountDeletion({ current_password: privacy.password });
      setPrivacy((state) => ({
        ...state,
        deletion,
        password: '',
        busy: false,
        message: deletion.status === 'cancelled' ? t('deletionCancelled') : t('deletionRequested'),
        error: '',
      }));
    } catch (error) {
      setPrivacy((state) => ({ ...state, busy: false, error: getApiError(error) }));
    }
  };

  return (
    <main className="container page profile-page">
      <header className="profile-header">
        <div className="profile-avatar" aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <div className="profile-header-content">
          <span>{t('accountSettings')}</span>
          <h1>{t('myProfile')}</h1>
          <p>{t('editProfile')}</p>
        </div>
        <span className="profile-role">
          <Icon name="users" size={15} />
          {t(user.role)}
        </span>
      </header>

      <div className="profile-grid">
        {user.role === 'student' && (
          <section
            className="profile-panel profile-learning-overview"
            aria-labelledby="profile-subscription-title"
          >
            <div className="profile-panel-heading">
              <span>
                <Icon name="wallet" size={20} />
              </span>
              <div>
                <h2 id="profile-subscription-title">{t('mySubscription')}</h2>
                <p>{t('subscriptionProfileHint')}</p>
              </div>
            </div>
            <div className="profile-learning-content">
              <div className="profile-learning-block">
                {subscription.loading ? (
                  <p role="status">{t('loading')}</p>
                ) : subscription.error ? (
                  <p role="alert">{subscription.error}</p>
                ) : (
                  <div className="profile-subscription-details">
                    <strong>
                      {language === 'ar'
                        ? subscription.data?.current?.plan.nameAr
                        : subscription.data?.current?.plan.nameEn}
                    </strong>
                    <p>
                      {language === 'ar'
                        ? {
                            upcoming: 'يبدأ الوصول في الفترة القادمة',
                            active: 'الوصول نشط',
                            expired: 'انتهى الوصول',
                            pending_review: 'الدفع قيد المراجعة',
                            pending_payment: 'بانتظار الدفع',
                            rejected: 'راجع إثبات الدفع',
                            none: 'لا يوجد اشتراك حالي',
                          }[subscription.data?.state]
                        : {
                            upcoming: 'Access starts in an upcoming period',
                            active: 'Access active',
                            expired: 'Access expired',
                            pending_review: 'Payment under review',
                            pending_payment: 'Awaiting payment',
                            rejected: 'Payment needs attention',
                            none: 'No current subscription',
                          }[subscription.data?.state]}
                    </p>
                    {subscription.data?.current?.endsAt && (
                      <p>
                        {language === 'ar' ? 'نهاية الوصول: ' : 'Access ends: '}
                        {new Intl.DateTimeFormat(language, {
                          dateStyle: 'medium',
                          timeZone: 'Africa/Cairo',
                        }).format(new Date(subscription.data.current.endsAt))}
                      </p>
                    )}
                    <Link className="profile-subscription-link" to="/subscriptions">
                      {language === 'ar' ? 'التغطية والتجديد' : 'Coverage and renewal'}
                    </Link>
                    <Link className="profile-subscription-link" to="/payment-history">
                      {t('paymentHistory')}
                    </Link>
                  </div>
                )}
              </div>
              <div
                className="profile-learning-preferences"
                aria-labelledby="learning-preferences-title"
              >
                <span>
                  <Icon name="chart" size={19} />
                </span>
                <div>
                  <h3 id="learning-preferences-title">{t('learningPreferences')}</h3>
                  <p>{t('learningPreferencesHint')}</p>
                </div>
                <Link className="button button-secondary" to="/onboarding">
                  {t('revisitOnboarding')}
                </Link>
              </div>
            </div>
          </section>
        )}
        <section className="profile-panel">
          <h2>{language === 'ar' ? 'أرقام التواصل وولي الأمر' : 'Contact and guardian details'}</h2>
          <p>
            {language === 'ar' ? 'رقم الطالب المسجل: ' : 'Registered student phone: '}
            <bdi>{user.phone_e164 || '—'}</bdi>
          </p>
          <p>
            {language === 'ar'
              ? 'لتصحيح رقم معتمد، افتح طلباً ليتم التحقق من الهوية قبل تغييره. يمكن تصحيح الدعوات المعلقة أدناه.'
              : 'Request a verified correction to an established contact. Pending guardian invitations can be corrected below.'}
          </p>
          <Link
            className="button button-secondary"
            to={`/support?new=1&category=account&subject=${encodeURIComponent(language === 'ar' ? 'طلب تصحيح رقم تواصل معتمد' : 'Verified contact correction request')}`}
          >
            {language === 'ar' ? 'طلب تصحيح رقم التواصل' : 'Request contact correction'}
          </Link>
          {user.role === 'student' && <FamilyLinkingPanel role="student" />}
        </section>
        <div className="profile-account-group">
          {!user.email_verified_at && (
            <section className="profile-verification" aria-label={t('emailVerification')}>
              <div>
                <strong>{t('verifyYourEmail')}</strong>
                <p>{t('verifyYourEmailHint')}</p>
              </div>
              <button
                type="button"
                className="button button-secondary"
                disabled={verificationState.busy}
                onClick={async () => {
                  setVerificationState({ busy: true, message: '', error: '' });
                  try {
                    await lmsApi.resendVerification();
                    setVerificationState({
                      busy: false,
                      message: t('verificationSent'),
                      error: '',
                    });
                  } catch (error) {
                    setVerificationState({ busy: false, message: '', error: getApiError(error) });
                  }
                }}
              >
                {verificationState.busy ? t('processing') : t('resendVerification')}
              </button>
              {(verificationState.message || verificationState.error) && (
                <p
                  className={`profile-message ${verificationState.error ? 'is-error' : 'is-success'}`}
                  role="status"
                >
                  {verificationState.error || verificationState.message}
                </p>
              )}
            </section>
          )}
          <PersonalDetailsForm
            profile={profile}
            setProfile={setProfile}
            state={profileState}
            onSubmit={submitProfile}
            t={t}
          />
          <PasswordForm
            password={password}
            setPassword={setPassword}
            state={passwordState}
            onSubmit={submitPassword}
            t={t}
          />
        </div>
        <PrivacyPanel
          privacy={privacy}
          setPrivacy={setPrivacy}
          onDownload={downloadData}
          onManageDeletion={manageDeletion}
          t={t}
        />
      </div>
    </main>
  );
}
