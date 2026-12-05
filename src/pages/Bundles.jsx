import { useCallback } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { lmsApi } from '../shared/api/lmsApi';
import { ErrorState, LoadingState } from '../shared/ui/StatusState';
import Icon from '../shared/ui/Icon';
import HeaderTechArt from '../shared/ui/HeaderTechArt';
import useAsyncResource from '../shared/hooks/useAsyncResource';
import GradeLottie from '../features/home/components/GradeLottie';
import '../styles/bundles.css';
import { intlLocale } from '../shared/lib/formatLocale';

const copy = {
  en: {
    eyebrow: 'Structured learning paths',
    title: 'Learn more with one connected path',
    subtitle: 'Follow courses in the right order through the subscription that matches your grade and path.',
    courses: 'courses',
    hours: 'learning hours',
    view: 'View learning path',
    empty: 'No learning paths are available yet.',
    emptyHint: 'You can still explore individual courses while we prepare the next connected path.',
    browseCourses: 'Browse individual courses',
    available: 'Available paths',
    path: 'Learning path',
    included: 'Included course sequence',
    more: 'more courses',
    adviceTitle: 'Small habits before you start',
    adviceHint: 'Use the path as a weekly rhythm, not just a list of courses.',
    advice: [
      ['clock', 'Start with one fixed slot', 'Choose a regular study time so the path becomes easier to keep.'],
      ['book', 'Finish in order', 'The sequence is arranged to reduce gaps between lessons.'],
      ['check', 'Review before moving on', 'After each course, revisit notes and solve one extra practice task.'],
    ],
    benefits: [
      ['book', 'Right order', 'Know what to learn next.'],
      ['chart', 'Visible progress', 'Follow one connected roadmap.'],
      ['award', 'Subscription ready', 'Start from the plan that fits your grade.'],
    ],
  },
  ar: {
    eyebrow: 'مسارات تعلم منظمة',
    title: 'تعلّم أكثر عبر مسار مترابط',
    subtitle: 'اتبع الدورات بالترتيب المناسب من خلال الاشتراك الذي يناسب صفك ومسارك.',
    courses: 'دورات',
    hours: 'ساعة تعلم',
    view: 'عرض مسار التعلم',
    empty: 'لا توجد مسارات تعلم متاحة حالياً.',
    emptyHint: 'يمكنك تصفح الدورات الفردية حتى ننتهي من تجهيز المسار المترابط التالي.',
    browseCourses: 'تصفح الدورات الفردية',
    available: 'مسارات متاحة',
    path: 'مسار تعلم',
    included: 'ترتيب الدورات داخل المسار',
    more: 'دورات إضافية',
    adviceTitle: 'عادات بسيطة قبل أن تبدأ',
    adviceHint: 'تعامل مع المسار كإيقاع أسبوعي، وليس مجرد قائمة دورات.',
    advice: [
      ['clock', 'ابدأ بموعد ثابت', 'اختر وقتاً منتظماً للمذاكرة حتى يصبح الالتزام أسهل.'],
      ['book', 'اتبع الترتيب', 'المسار مرتب ليقلل الفجوات بين الدروس والمهارات.'],
      ['check', 'راجع قبل الانتقال', 'بعد كل دورة، راجع ملاحظاتك وحل تدريباً إضافياً واحداً.'],
    ],
    benefits: [
      ['book', 'ترتيب واضح', 'اعرف ما ستتعلمه تالياً.'],
      ['chart', 'تقدم ظاهر', 'تابع خريطة تعلم مترابطة.'],
      ['award', 'جاهز للاشتراك', 'ابدأ من الخطة المناسبة لصفك.'],
    ],
  },
};
export default function Bundles() {
  const { language } = useLanguage(),
    text = copy[language] || copy.en;
  const loadLearningPaths = useCallback(() => lmsApi.learningPaths(), []);
  const { status, data: items, error, reload } = useAsyncResource(loadLearningPaths, []);
  if (status === 'loading') return <LoadingState />;
  if (status === 'error') return <ErrorState message={error} onRetry={reload} />;
  return (
    <main className="bundle-catalog-page">
      <header className="bundle-catalog-hero">
        <HeaderTechArt variant="journey" />
        <div className="container bundle-catalog-hero-inner">
          <div>
            <span className="bundle-catalog-kicker">{text.eyebrow}</span>
            <h1>
              {language === 'ar' ? (
                <>
                  <span>تعلّم أكثر عبر</span>{' '}
                  <span className="bundle-title-accent">مسار مترابط</span>
                </>
              ) : text.title}
            </h1>
            <p>{text.subtitle}</p>
          </div>
          <div className="bundle-catalog-count" aria-label={text.available}>
            <span>
              <strong>{items.length.toLocaleString(intlLocale(language))}</strong>
              <small>{text.available}</small>
            </span>
          </div>
        </div>
      </header>

      <div className="container bundle-catalog-content">
        <aside className="bundle-benefits" aria-label={text.eyebrow}>
          {text.benefits.map(([icon, title, description]) => (
            <div key={title}>
              <span>
                <Icon name={icon} size={18} />
              </span>
              <p>
                <strong>{title}</strong>
                <small>{description}</small>
              </p>
            </div>
          ))}
        </aside>

        {items.length ? (
          <>
            <section className="bundle-grid" aria-label={text.available}>
              {items.map((bundle, bundleIndex) => (
                <article className="bundle-card" key={bundle.id}>
                  <div className="bundle-card-art" aria-hidden="true">
                    <Icon name={bundleIndex % 2 === 0 ? 'book' : 'chart'} size={26} />
                    <span>0{bundleIndex + 1}</span>
                  </div>
                  <div className="bundle-card-body">
                    <div className="bundle-card-meta">
                      <span>
                        <Icon name="book" size={13} />
                        {bundle.courseCount} {text.courses}
                      </span>
                      <span>
                        <Icon name="clock" size={13} />
                        {Math.round(bundle.durationMinutes / 60)} {text.hours}
                      </span>
                    </div>
                    <h2><bdi>{language === 'ar' ? bundle.name : bundle.nameEn}</bdi></h2>
                    <p>{language === 'ar' ? bundle.description : bundle.descriptionEn}</p>

                    <div className="bundle-card-sequence">
                      <small>{text.included}</small>
                      <ol>
                        {bundle.courses.slice(0, 3).map((course) => (
                          <li key={course.id}>
                            <span>{course.position}</span>
                            <bdi>{language === 'ar' ? course.title : course.titleEn}</bdi>
                          </li>
                        ))}
                      </ol>
                      {bundle.courses.length > 3 && (
                        <span className="bundle-card-more">
                          +{bundle.courses.length - 3} {text.more}
                        </span>
                      )}
                    </div>

                    <footer className="bundle-card-footer">
                      <Link className="bundle-card-action" to={`/learning-paths/${bundle.id}`}>
                        <span>{text.view}</span>
                        <Icon name="arrow" className="directional-icon" size={18} />
                      </Link>
                    </footer>
                  </div>
                </article>
              ))}
            </section>

            <section className="bundle-advice" aria-labelledby="bundle-advice-title">
              <div className="bundle-advice-intro">
                <span aria-hidden="true">
                  <Icon name="check" size={15} />
                </span>
                <div>
                  <h2 id="bundle-advice-title">{text.adviceTitle}</h2>
                  <p>{text.adviceHint}</p>
                </div>
              </div>
              <div className="bundle-advice-list">
                {text.advice.map(([icon, title, description]) => (
                  <article key={title}>
                    <span>
                      <Icon name={icon} size={17} />
                    </span>
                    <div>
                      <h3>{title}</h3>
                      <p>{description}</p>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          </>
        ) : (
          <section className="bundle-empty-state" role="status">
            <div className="bundle-empty-visual" aria-hidden="true">
              <GradeLottie tone="journey" />
              <span>
                <Icon name="chart" size={24} />
              </span>
            </div>
            <span className="bundle-empty-kicker">{text.path}</span>
            <h2>{text.empty}</h2>
            <p>{text.emptyHint}</p>
            <Link className="button button-primary" to="/courses">
              {text.browseCourses}
              <Icon name="arrow" className="directional-icon" size={17} />
            </Link>
          </section>
        )}
      </div>
    </main>
  );
}
