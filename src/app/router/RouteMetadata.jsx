import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../../i18n/LanguageContext';

const SITE_NAMES = {
  en: 'TIBYAN',
  ar: 'تِبيان',
};
const SITE_URL = (import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, '');
const SOCIAL_IMAGE = `${SITE_URL}/images/ahmed-lms-social-preview.webp`;
const PRIVATE_PATHS = [
  '/dashboard',
  '/credentials',
  '/my-courses',
  '/profile',
  '/notifications',
  '/wishlist',
  '/support',
  '/checkout',
  '/bundle-checkout',
  '/payment-history',
  '/onboarding',
  '/planner',
  '/my-assessments',
  '/my-assignments',
  '/assessment-history',
  '/order-confirmation',
  '/course-player',
  '/student-progress',
  '/course-assessment',
  '/assessment-review',
  '/subscription-checkout',
  '/saved-lessons',
  '/saved-reading',
  '/certificate/',
  '/parent-dashboard',
  '/login',
  '/register',
  '/guardian-invitation',
  '/forgot-password',
  '/reset-password',
  '/email-verification',
];

const routes = [
  [
    /^\/$/,
    [
      'Learn programming with confidence',
      'اتعلم البرمجة بثقة',
      'Structured programming courses for Egyptian secondary students.',
      'برامج برمجة منظمة لطلاب المرحلة الثانوية في مصر.',
    ],
  ],
  [
    /^\/(?:learning-paths|bundles)(?:\/|$)/,
    [
      'Learning paths',
      'مسارات التعلم',
      'Explore connected learning paths with clear course progression.',
      'استكشف مسارات تعلم مترابطة بتدرج واضح بين الدورات.',
    ],
  ],
  [
    /^\/courses(?:\/|$)/,
    [
      'Courses',
      'الدورات',
      'Explore practical programming courses and choose your learning path.',
      'استكشف دورات البرمجة العملية واختر مسارك التعليمي.',
    ],
  ],
  [
    /^\/subscriptions$/,
    [
      'Subscription plans',
      'خطط الاشتراك',
      'Compare current LMS plans, approved payment methods, and secure registration instructions.',
      'قارن خطط الاشتراك وطرق الدفع المعتمدة وتعليمات التسجيل الآمن.',
    ],
  ],
  [/^\/assessment-review\//, ['Attempt review', 'مراجعة المحاولة']],
  [/^\/subscription-checkout\//, ['Renew subscription', 'تجديد الاشتراك']],
  [/^\/saved-lessons$/, ['Saved lessons & notes', 'دروسي المحفوظة وملاحظاتي']],
  [/^\/saved-reading$/, ['Saved reading', 'مواد القراءة المحفوظة']],
  [/^\/course-preview\//, ['Course preview', 'معاينة الدورة']],
  [/^\/course-reviews\//, ['Course reviews', 'تقييمات الدورة']],
  [/^\/search$/, ['Search courses', 'البحث عن دورات']],
  [/^\/login$/, ['Sign in', 'تسجيل الدخول']],
  [/^\/register$/, ['Create account', 'إنشاء حساب']],
  [/^\/guardian-invitation\//, ['Activate guardian account', 'تفعيل حساب ولي الأمر']],
  [/^\/forgot-password$/, ['Recover account', 'استعادة الحساب']],
  [/^\/reset-password$/, ['Reset password', 'إعادة تعيين كلمة المرور']],
  [/^\/email-verification$/, ['Verify email', 'تأكيد البريد الإلكتروني']],
  [/^\/certificates\/verify/, ['Verify certificate', 'التحقق من الشهادة']],
  [/^\/dashboard$/, ['Learning dashboard', 'لوحة التعلم']],
  [/^\/credentials$/, ['My certificates', 'شهاداتي']],
  [/^\/my-courses$/, ['My courses', 'دوراتي']],
  [/^\/profile$/, ['Profile', 'الملف الشخصي']],
  [/^\/notifications$/, ['Notifications', 'الإشعارات']],
  [/^\/wishlist$/, ['Saved courses', 'الدورات المحفوظة']],
  [/^\/support(?:\/|$)/, ['Student support', 'دعم الطلاب']],
  [/^\/checkout\//, ['Checkout', 'الدفع']],
  [/^\/bundle-checkout\//, ['Learning path checkout', 'دفع مسار التعلم']],
  [/^\/payment-history$/, ['Payment history', 'سجل المدفوعات']],
  [/^\/onboarding$/, ['Learning setup', 'إعداد رحلة التعلم']],
  [/^\/planner$/, ['Learning planner', 'مخطط التعلم']],
  [/^\/my-assessments(?:\/|$)/, ['Assessments & assignments', 'التقييمات والمهام']],
  [/^\/my-assignments$/, ['My assignments', 'مهامي الدراسية']],
  [/^\/assessment-history$/, ['Assessment history', 'سجل التقييمات']],
  [/^\/course-player\//, ['Course player', 'مشغل الدورة']],
  [/^\/student-progress\//, ['Learning progress', 'تقدم التعلم']],
  [/^\/course-assessment\//, ['Assessment', 'الاختبار']],
  [/^\/certificate\//, ['Certificate', 'الشهادة']],
  [/^\/parent-dashboard(?:\/|$)/, ['Parent dashboard', 'لوحة ولي الأمر']],
  [/^\/faq$/, ['Frequently asked questions', 'الأسئلة الشائعة']],
  [/^\/contact$/, ['Contact us', 'تواصل معنا']],
  [/^\/about$/, ['About us', 'من نحن']],
  [/^\/terms$/, ['Terms of service', 'شروط الاستخدام']],
  [/^\/privacy$/, ['Privacy policy', 'سياسة الخصوصية']],
];

const upsertMeta = (name, content) => {
  let element = document.head.querySelector(`meta[name="${name}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('name', name);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const upsertPropertyMeta = (property, content) => {
  let element = document.head.querySelector(`meta[property="${property}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const upsertCanonical = (pathname) => {
  let element = document.head.querySelector('link[rel="canonical"]');
  if (!element) {
    element = document.createElement('link');
    element.setAttribute('rel', 'canonical');
    document.head.appendChild(element);
  }
  element.setAttribute('href', new window.URL(pathname, SITE_URL).toString());
};

export default function RouteMetadata() {
  const { pathname } = useLocation();
  const { language } = useLanguage();

  useEffect(() => {
    const match = routes.find(([pattern]) => pattern.test(pathname));
    const values = match?.[1] || ['Page not found', 'الصفحة غير موجودة'];
    const isArabic = language === 'ar';
    const siteName = SITE_NAMES[isArabic ? 'ar' : 'en'];
    const title = values[isArabic ? 1 : 0];
    const description =
      values[isArabic ? 3 : 2] ||
      (isArabic
        ? 'تعلم البرمجة خطوة بخطوة مع TIBYAN.'
        : 'Learn programming step by step with TIBYAN.');

    const fullTitle = `${title} | ${siteName}`;
    const canonical = new window.URL(pathname, SITE_URL).toString();
    document.title = fullTitle;
    upsertMeta('description', description);
    const isPrivate =
      pathname === '/search' || PRIVATE_PATHS.some((path) => pathname.startsWith(path));
    upsertMeta('robots', isPrivate ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('twitter:card', 'summary_large_image');
    upsertMeta('twitter:title', fullTitle);
    upsertMeta('twitter:description', description);
    upsertMeta('twitter:image', SOCIAL_IMAGE);
    upsertPropertyMeta('og:site_name', siteName);
    upsertPropertyMeta('og:type', 'website');
    upsertPropertyMeta('og:title', fullTitle);
    upsertPropertyMeta('og:description', description);
    upsertPropertyMeta('og:url', canonical);
    upsertPropertyMeta('og:image', SOCIAL_IMAGE);
    upsertPropertyMeta('og:image:width', '1200');
    upsertPropertyMeta('og:image:height', '630');
    upsertPropertyMeta('og:locale', isArabic ? 'ar_EG' : 'en_US');
    upsertPropertyMeta('og:locale:alternate', isArabic ? 'en_US' : 'ar_EG');
    upsertCanonical(pathname);
  }, [language, pathname]);

  return null;
}
