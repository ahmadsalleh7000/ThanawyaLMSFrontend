import { Link } from 'react-router-dom';
import { useAuth } from '../features/auth';
import { useCatalog } from '../features/catalog';
import { useLanguage } from '../i18n/LanguageContext';
import Icon from '../shared/ui/Icon';
import HeaderTechArt from '../shared/ui/HeaderTechArt';
import '../styles/about.css';
import { intlLocale } from '../shared/lib/formatLocale';

const content = {
  en: {
    eyebrow: 'ABOUT AHMED LMS',
    title: 'Programming education with a clear purpose.',
    intro:
      'We help Egyptian secondary students understand programming, practise it, and see their progress without unnecessary complexity.',
    explore: 'Explore courses',
    method: 'See how learning works',
    missionTitle: 'Our mission',
    mission:
      'Every learning path connects explanation, guided practice, assessment, and visible progress. Students know what to do next, while parents can understand how learning is developing.',
    courses: 'Available courses',
    lessons: 'Focused lessons',
    grades: 'Secondary grades',
    principlesTitle: 'Learning standard',
    principles: [
      [
        'book',
        'Understand first',
        'Short, focused explanations build the idea before asking students to apply it.',
      ],
      [
        'code',
        'Practise actively',
        'Guided coding tasks turn passive watching into real skill development.',
      ],
      [
        'check',
        'Check understanding',
        'Clear assessments reveal what is strong and what needs another look.',
      ],
      [
        'chart',
        'See progress',
        'Students and parents can follow completion, results, and the next useful step.',
      ],
    ],
    journeyTitle: 'Learning journey',
    journey: [
      ['01', 'Learn', 'Understand one concept at a time.'],
      ['02', 'Apply', 'Use it in a focused coding task.'],
      ['03', 'Review', 'Receive feedback and revisit gaps.'],
      ['04', 'Progress', 'Continue with evidence of improvement.'],
    ],
    audienceTitle: 'Clarity for students. Reassurance for parents.',
    student: 'For students',
    studentTitle: 'A calmer way to learn programming',
    studentText:
      'Clear lessons, practical work, saved notes, assessments, and a visible next step.',
    parent: 'For parents',
    parentTitle: 'Progress you can understand',
    parentText:
      'Course assignment, payment status, learning progress, and family visibility in one place.',
    trustTitle: 'Our commitments',
    commitments: [
      [
        'No invented partnerships',
        'We clearly distinguish our academic support from official ministry affiliation.',
      ],
      [
        'Protected course access',
        'Paid learning unlocks only after server-confirmed enrollment or payment approval.',
      ],
      [
        'Human-reviewed payments',
        'Manual InstaPay and wallet receipts remain pending until an administrator verifies them.',
      ],
      [
        'Bilingual by design',
        'Core learning and family journeys are reviewed in Arabic and English.',
      ],
    ],
    instructor: 'Instruction and course ownership are identified clearly on each program page.',
    ctaTitle: 'Your next step',
    ctaText:
      'Explore the catalogue, compare learning paths, or choose the subscription that matches your study period.',
    ctaPrimary: 'Browse courses',
    ctaSecondary: 'View learning paths',
    ctaTertiary: 'Subscription plans',
    dashboard: 'Open my learning space',
  },
  ar: {
    eyebrow: 'عن تِبيان',
    title: 'تعليم البرمجة بهدف واضح.',
    intro:
      'نساعد طلاب المرحلة الثانوية في مصر على فهم البرمجة وتطبيقها ورؤية تقدمهم دون تعقيد غير ضروري.',
    explore: 'استكشف الدورات',
    method: 'شاهد طريقة التعلم',
    missionTitle: 'رسالتنا',
    mission:
      'يربط كل مسار بين الشرح والتدريب الموجّه والتقييم والتقدم الواضح. يعرف الطالب خطوته التالية، ويستطيع ولي الأمر فهم تطور التعلم.',
    courses: 'دورات متاحة',
    lessons: 'دروس مركزة',
    grades: 'صفوف ثانوية',
    principlesTitle: 'معيار التعلم',
    principles: [
      ['book', 'افهم أولاً', 'شرح قصير ومركز يبني الفكرة قبل أن يبدأ الطالب في تطبيقها.'],
      ['code', 'طبّق بنفسك', 'تدريبات برمجية موجّهة تحوّل المشاهدة إلى مهارة حقيقية.'],
      ['check', 'اختبر فهمك', 'تقييم واضح يبيّن نقاط القوة وما يحتاج إلى مراجعة.'],
      ['chart', 'شاهد تقدمك', 'يتابع الطالب وولي الأمر الإنجاز والنتائج والخطوة التالية.'],
    ],
    journeyTitle: 'رحلة التعلم',
    journey: [
      ['01', 'تعلّم', 'افهم مفهوماً واحداً في كل مرة.'],
      ['02', 'طبّق', 'استخدمه في تدريب برمجي مركز.'],
      ['03', 'راجع', 'استفد من التغذية الراجعة وعالج الفجوات.'],
      ['04', 'تقدّم', 'واصل التعلم بدليل واضح على تحسنك.'],
    ],
    audienceTitle: 'وضوح للطالب. واطمئنان لولي الأمر.',
    student: 'للطالب',
    studentTitle: 'طريقة أهدأ لتعلم البرمجة',
    studentText: 'دروس واضحة وتدريب عملي وملاحظات محفوظة وتقييمات وخطوة تالية ظاهرة.',
    parent: 'لولي الأمر',
    parentTitle: 'تقدم يمكنك فهمه',
    parentText: 'إسناد الدورات وحالة الدفع وتقدم التعلم وربط الأسرة في مكان واحد.',
    trustTitle: 'التزاماتنا',
    commitments: [
      ['دون شراكات غير حقيقية', 'نفرّق بوضوح بين الدعم الأكاديمي وأي انتساب رسمي لوزارة التعليم.'],
      [
        'وصول محمي للدورات',
        'لا تُفتح الدورات المدفوعة إلا بعد تأكيد التسجيل أو قبول الدفع من الخادم.',
      ],
      ['مراجعة بشرية للمدفوعات', 'تبقى إيصالات إنستا باي والمحافظ معلقة حتى يراجعها مسؤول المنصة.'],
      ['ثنائية اللغة من الأساس', 'نراجع رحلات التعلم والأسرة الأساسية بالعربية والإنجليزية.'],
    ],
    instructor: 'يظهر اسم المدرّس ومسؤوليته عن المحتوى بوضوح في صفحة كل برنامج.',
    ctaTitle: 'خطوتك التالية',
    ctaText: 'استكشف الدورات، وقارن مسارات التعلم، أو اختر الاشتراك المناسب لمدة دراستك.',
    ctaPrimary: 'تصفح الدورات',
    ctaSecondary: 'عرض مسارات التعلم',
    ctaTertiary: 'خطط الاشتراك',
    dashboard: 'افتح مساحة تعلمي',
  },
};

function SectionHeading({ title, id }) {
  return (
    <header className="about-section-heading">
      <h2 id={id}>{title}</h2>
    </header>
  );
}

export default function About() {
  const { language } = useLanguage();
  const { user } = useAuth();
  const { courses } = useCatalog();
  const text = content[language] || content.en;
  const lessonCount = courses.reduce((total, course) => total + (course.lessons?.length || 0), 0);
  const courseMetric = courses.length || 2;
  const lessonMetric = lessonCount || 12;
  const missionMetrics = [
    [courseMetric, text.courses, 'book'],
    [lessonMetric, text.lessons, 'code'],
    [2, text.grades, 'chart'],
  ];

  return (
    <main className="about-page">
      <section className="about-hero" aria-labelledby="about-title">
        <HeaderTechArt variant="about" />
        <div className="container about-hero-inner">
          <div className="about-hero-copy">
            <span className="about-eyebrow">
              <Icon name="code" size={16} />
              {text.eyebrow}
            </span>
            <h1 id="about-title">{text.title}</h1>
            <p>{text.intro}</p>
            <div>
              <Link className="button button-primary" to="/courses">
                {text.explore}
                <Icon name="arrow" className="directional-icon" />
              </Link>
              <a className="button button-secondary" href="#learning-standard">
                {text.method}
              </a>
            </div>
            <dl className="about-hero-stats">
              {missionMetrics.map(([value, label, icon]) => (
                <div key={label}>
                  <dt>
                    <Icon name={icon} size={17} />
                    {label}
                  </dt>
                  <dd>{Number(value).toLocaleString(intlLocale(language))}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="about-hero-visual" aria-hidden="true">
            <div className="about-terminal">
              <header>
                <i />
                <i />
                <i />
                <span>academy.py</span>
              </header>
              <code>
                <b>def</b> learn(topic):{`\n`} understand(topic){`\n`} practise(topic){`\n`}{' '}
                <b>return</b> progress
              </code>
            </div>
            <span className="about-floating-badge">
              <Icon name="award" size={20} />
              learn(); apply(); grow();
            </span>
          </div>
        </div>
      </section>

      <section className="container about-mission" aria-labelledby="about-mission-title">
        <div>
          <SectionHeading
            title={text.missionTitle}
            id="about-mission-title"
          />
          <p>{text.mission}</p>
          <div className="about-audience-grid" aria-label={text.audienceTitle}>
            <article>
              <span>
                <Icon name="user" size={18} />
                {text.student}
              </span>
              <h3>{text.studentTitle}</h3>
              <p>{text.studentText}</p>
            </article>
            <article>
              <span>
                <Icon name="users" size={18} />
                {text.parent}
              </span>
              <h3>{text.parentTitle}</h3>
              <p>{text.parentText}</p>
            </article>
          </div>
        </div>
        <aside className="about-hero-code" aria-hidden="true">
          <code>purpose = understand + practise + progress</code>
          <span>{'{ student, parent, future }'}</span>
        </aside>
      </section>

      <section
        id="learning-standard"
        className="about-section about-principles"
        aria-labelledby="principles-title"
      >
        <div className="container">
          <SectionHeading
            title={text.principlesTitle}
            id="principles-title"
          />
          <div className="about-principle-grid">
            {text.principles.map(([icon, title, description], index) => (
              <article key={title}>
                <span>
                  <Icon name={icon} size={22} />
                </span>
                <small>0{index + 1}</small>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="container about-journey" aria-labelledby="journey-title">
        <SectionHeading
          title={text.journeyTitle}
          id="journey-title"
        />
        <ol>
          {text.journey.map(([number, title, description]) => (
            <li key={number}>
              <span>{number}</span>
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="container about-trust" aria-labelledby="trust-title">
        <SectionHeading title={text.trustTitle} id="trust-title" />
        <div className="about-trust-grid">
          {text.commitments.map(([title, description]) => (
            <article key={title}>
              <Icon name="check" size={17} />
              <div>
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="about-instructor-note">
          <Icon name="users" size={18} />
          {text.instructor}
        </p>
      </section>

      <section className="container about-cta" aria-labelledby="about-cta-title">
        <div>
          <h2 id="about-cta-title">{text.ctaTitle}</h2>
          <p>{text.ctaText}</p>
        </div>
        <div>
          <Link className="button button-primary" to="/courses">
            {text.ctaPrimary}
            <Icon name="arrow" className="directional-icon" />
          </Link>
          <Link
            className="button button-secondary"
            to={user ? (user.role === 'parent' ? '/parent-dashboard' : '/dashboard') : '/learning-paths'}
          >
            {user ? text.dashboard : text.ctaSecondary}
          </Link>
          {!user && (
            <Link className="button button-secondary about-cta-subtle" to="/subscriptions">
              {text.ctaTertiary}
            </Link>
          )}
        </div>
      </section>
    </main>
  );
}
