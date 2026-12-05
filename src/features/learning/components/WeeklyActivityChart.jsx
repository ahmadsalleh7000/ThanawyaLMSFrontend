import { useLanguage } from '../../../i18n/LanguageContext';
import Icon from '../../../shared/ui/Icon';
import { formatLocalizedNumber, intlLocale } from '../../../shared/lib/formatLocale';

/**
 * WeeklyActivityChart
 * Displays a 7-day bar chart showing completed lessons per day.
 *
 * @param {Array<{date: string, completedLessons: number}>} weeklyActivity - Daily activity data
 * @param {string} title - Chart title (optional)
 * @param {string} subtitle - Chart subtitle hint (optional)
 * @returns {ReactNode}
 */
export default function WeeklyActivityChart({ weeklyActivity = [], title, subtitle }) {
  const { language } = useLanguage();
  const activity = Array.isArray(weeklyActivity) ? weeklyActivity : [];

  const labels =
    language === 'ar'
      ? {
          weekly: 'نشاط آخر 7 أيام',
          weeklyHint: 'عدد الدروس المكتملة كل يوم',
          today: 'اليوم',
        }
      : {
          weekly: 'Last 7 days',
          weeklyHint: 'Completed lessons per day',
          today: 'Today',
        };

  const displayTitle = title || labels.weekly;
  const displaySubtitle = subtitle || labels.weeklyHint;

  // Calculate max value for proportional scaling
  const maxActivity = Math.max(1, ...activity.map((item) => item.completedLessons));

  if (activity.length === 0) {
    return (
      <section className="weekly-activity-chart">
        <div className="section-heading">
          <small>{displaySubtitle}</small>
          <h3>{displayTitle}</h3>
        </div>
        <div className="dashboard-activity-empty">
          <Icon name="chart" size={24} />
          <strong>
            {language === 'ar' ? 'كل درس تصنع به فرقاً' : 'A little progress goes a long way'}
          </strong>
          <p>
            {language === 'ar'
              ? 'أكمل درسك القادم، وسيظهر نشاطك هنا لتتابع تقدمك خلال الأسبوع.'
              : 'Complete your next lesson and your weekly activity will appear here.'}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section className="weekly-activity-chart">
      <div className="section-heading">
        <small>{displaySubtitle}</small>
        <h3>{displayTitle}</h3>
      </div>
      <div className="weekly-chart">
        {activity.map((item, index) => (
          <div key={item.date} className="day-column">
            <span className="bar-container">
              <i
                className="bar"
                style={{
                  height: `${item.completedLessons > 0 ? Math.max(8, (item.completedLessons / maxActivity) * 100) : 0}%`,
                }}
              />
              <b className="count">{formatLocalizedNumber(item.completedLessons, language)}</b>
            </span>
            <small className="day-label">
              {index === 6
                ? labels.today
                : new Intl.DateTimeFormat(intlLocale(language), { weekday: 'short' }).format(
                    new Date(`${item.date}T12:00:00`),
                  )}
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}
