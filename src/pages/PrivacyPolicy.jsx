import { useLanguage } from '../i18n/LanguageContext';
import Icon from '../shared/ui/Icon';
import '../styles/privacy.css';

export default function PrivacyPolicy() {
  const { t, language } = useLanguage();
  const isArabic = language === 'ar';
  const sections = isArabic
    ? [
        [
          'البيانات التي نجمعها',
          'نجمع بيانات الحساب والتعلّم والدفع اللازمة لتقديم المنصة وحمايتها وتحسينها.',
        ],
        [
          'الحماية والاستخدام',
          'نقيد الوصول إلى البيانات، ولا نعرض أسرار الدفع أو الملفات الخاصة للعامة. نحتفظ بالسجلات المالية والتعليمية وفق الالتزامات التشغيلية والقانونية.',
        ],
        [
          'حقوقك',
          'يمكنك تنزيل نسخة قابلة للنقل من بياناتك من صفحة الملف الشخصي، أو تقديم طلب حذف محمي بكلمة المرور مع مهلة تراجع مدتها 30 يوماً.',
        ],
        [
          'جدول الحذف',
          'يظهر موعد التنفيذ الدقيق وقرار المراجعة في الملف الشخصي. بعد الموافقة وانتهاء المهلة، ينفذ النظام إخفاء الهوية آلياً.',
        ],
        [
          'الاحتفاظ المحدود',
          'تُحذف بيانات الحساب والتعلم والتواصل والملفات الخاصة. تبقى الفواتير والطلبات ومراجع التحويل الدنيا محمية لمدة 7 سنوات وتُحذف آلياً بعدها.',
        ],
        [
          'ملفات الارتباط',
          'نستخدم التخزين وملفات الارتباط الضرورية لتسجيل الدخول والأمان وتفضيلات اللغة.',
        ],
      ]
    : [
        [
          'Information we collect',
          'We collect the account, learning, and payment information required to deliver, secure, and improve the platform.',
        ],
        [
          'Protection and use',
          'Access is restricted, and payment secrets or private files are never made public. Financial and learning records are retained when operational or legal obligations require it.',
        ],
        [
          'Your rights',
          'You can download a portable copy of your data from your profile or submit a password-protected deletion request with a 30-day cooling-off period.',
        ],
        [
          'Deletion schedule',
          'Your profile shows the exact execution time and the administrator review decision. After approval and the cooling-off period, secure anonymization runs automatically.',
        ],
        [
          'Limited retention',
          'Profile, learning, communication, and private-file data is erased. Minimal invoices, orders, and transfer-review references remain protected for seven years and are then automatically pruned.',
        ],
        [
          'Cookies and storage',
          'We use storage and cookies required for authentication, security, and language preferences.',
        ],
      ];
  const highlights = isArabic
    ? [
        ['lock', 'بياناتك محمية', 'لا نعرض ملفاتك أو بيانات الدفع للعامة.'],
        ['user', 'تحكم واضح', 'يمكنك تصدير بياناتك أو طلب حذف الحساب.'],
        ['clock', 'احتفاظ محدود', 'نحتفظ فقط بما يلزم للتشغيل والالتزام القانوني.'],
      ]
    : [
        ['lock', 'Protected data', 'Private files and payment details are never public.'],
        ['user', 'Clear control', 'Export your data or request account deletion.'],
        ['clock', 'Limited retention', 'We keep only what operations and law require.'],
      ];

  return (
    <main className="container page privacy-page">
      <header className="privacy-hero">
        <div>
          <span>{isArabic ? 'الخصوصية والبيانات' : 'Privacy and Data'}</span>
          <h1>{t('privacyPolicy')}</h1>
          <p>
            {isArabic
              ? 'ملخص واضح لما نجمعه، ولماذا نستخدمه، وكيف تتحكم في بياناتك.'
              : 'A clear summary of what we collect, why we use it, and how you control your data.'}
          </p>
        </div>
        <div className="privacy-highlights" aria-label={isArabic ? 'نقاط الخصوصية' : 'Privacy highlights'}>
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

      <div className="privacy-list" aria-label={t('privacyPolicy')}>
        {sections.map(([title, description], index) => (
          <section className="privacy-item" key={title}>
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
