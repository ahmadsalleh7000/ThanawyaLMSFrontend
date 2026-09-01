import { useLanguage } from '../i18n/LanguageContext';
import Icon from '../shared/ui/Icon';
import '../styles/terms.css';

export default function TermsOfService() {
  const { t, language } = useLanguage();
  const isArabic = language === 'ar';
  const highlights = isArabic
    ? [
        ['check', 'استخدام واضح', 'استخدم المنصة للتعلم والتدريب فقط.'],
        ['book', 'حقوق المحتوى', 'الدروس والملفات التعليمية محفوظة للأكاديمية.'],
        ['user', 'مسؤولية الحساب', 'حافظ على بيانات دخولك ولا تشارك الحساب.'],
      ]
    : [
        ['check', 'Clear use', 'Use the platform for learning and practice only.'],
        ['book', 'Content rights', 'Lessons and learning files remain protected.'],
        ['user', 'Account responsibility', 'Keep your sign-in details private.'],
      ];
  const sections = isArabic
    ? [
        [
          'التعريف',
          'باستخدامك لأكاديمية أحمد للبرمجة، فإنك توافق على هذه الشروط التي تنظّم استخدام المنصة والدورات والخدمات المرتبطة بها.',
        ],
        [
          'مسؤوليات المستخدم',
          'تلتزم باستخدام المنصة بطريقة قانونية ومحترمة، وعدم إساءة استخدام الحساب أو محاولة تعطيل الخدمة أو التأثير على تجربة الآخرين.',
        ],
        [
          'حقوق المحتوى',
          'جميع الدروس والمواد التعليمية محمية ولا يجوز نسخها أو إعادة نشرها أو مشاركتها خارج المنصة دون إذن واضح.',
        ],
        [
          'الاشتراكات والدفع',
          'تتم مراجعة الاشتراكات وعمليات الدفع وفق الخطوات الموضحة داخل المنصة، وقد تتطلب بعض الطلبات تأكيداً أو مراجعة إدارية.',
        ],
        [
          'إيقاف الوصول',
          'قد يتم تقييد الوصول عند مخالفة الشروط أو إساءة استخدام المنصة، مع الحفاظ على السجلات اللازمة للتشغيل والالتزام القانوني.',
        ],
        [
          'تحديث الشروط',
          'قد نحدّث هذه الشروط عند تحسين الخدمة أو تغيّر المتطلبات. استمرار استخدامك للمنصة يعني قبول النسخة المحدّثة.',
        ],
      ]
    : [
        [
          'Introduction',
          'By using Ahmed LMS, you agree to these terms governing access to the platform, courses, and related services.',
        ],
        [
          'User responsibilities',
          'Use the platform lawfully and respectfully. Do not misuse accounts, disrupt service, or affect the learning experience of others.',
        ],
        [
          'Content rights',
          'All lessons and educational materials are protected and may not be copied, republished, or shared outside the platform without permission.',
        ],
        [
          'Subscriptions and payment',
          'Subscriptions and payment requests are reviewed according to the steps shown in the platform and may require confirmation or administrator review.',
        ],
        [
          'Access restrictions',
          'Access may be limited when terms are violated or the platform is misused, while retaining records required for operations and legal compliance.',
        ],
        [
          'Terms updates',
          'We may update these terms as the service improves or requirements change. Continued use means acceptance of the updated version.',
        ],
      ];

  return (
    <main className="container page terms-page">
      <header className="terms-hero">
        <div>
          <span>{isArabic ? 'الاستخدام والالتزام' : 'Use and Agreement'}</span>
          <h1>{t('termsOfService')}</h1>
          <p>
            {isArabic
              ? 'نقاط مختصرة توضّح قواعد استخدام المنصة وحماية المحتوى وتجربة التعلم.'
              : 'A concise guide to platform use, content protection, and the learning experience.'}
          </p>
        </div>
        <div className="terms-highlights" aria-label={isArabic ? 'ملخص الشروط' : 'Terms highlights'}>
          {highlights.map(([icon, title, text]) => (
            <article key={title}>
              <Icon name={icon} size={18} />
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
      </header>

      <div className="terms-list" aria-label={t('termsOfService')}>
        {sections.map(([title, description], index) => (
          <section className="terms-item" key={title}>
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
