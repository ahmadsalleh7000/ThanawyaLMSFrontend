import { useLanguage } from '../../../i18n/LanguageContext';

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
  const maxActivity = Math.max(1, ...weeklyActivity.map((item) => item.completedLessons));

  if (!weeklyActivity || weeklyActivity.length === 0) {
    return (
      <section className="weekly-activity-chart">
        <div className="section-heading">
          <small>{displaySubtitle}</small>
          <h3>{displayTitle}</h3>
        </div>
        <p className="no-data">{language === 'ar' ? 'لا توجد بيانات' : 'No activity data'}</p>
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
        {weeklyActivity.map((item, index) => (
          <div key={item.date} className="day-column">
            <span className="bar-container">
              <i
                className="bar"
                style={{ height: `${Math.max(8, (item.completedLessons / maxActivity) * 100)}%` }}
              />
              <b className="count">{item.completedLessons}</b>
            </span>
            <small className="day-label">
              {index === 6
                ? labels.today
                : new Intl.DateTimeFormat(language, { weekday: 'short' }).format(
                    new Date(`${item.date}T12:00:00`),
                  )}
            </small>
          </div>
        ))}
      </div>
    </section>
  );
}
